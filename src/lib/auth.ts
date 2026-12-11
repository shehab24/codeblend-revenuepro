import { NextAuthOptions, getServerSession } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { cache } from "react";

const prisma = new PrismaClient();

// Server-side auth helper - replaces Clerk's auth()
// Returns { userId } like Clerk did, or { userId: null } if not authenticated
export const auth = cache(async () => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { userId: null };
  }
  return { userId: session.user.id };
});

// Server-side current user helper - replaces Clerk's currentUser()
// Returns full user data or null
export const currentUser = cache(async () => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return null;
  }
  
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  
  if (!user) return null;
  
  // Return in a format similar to Clerk's currentUser
  return {
    id: user.id,
    email: user.email,
    fullName: user.name,
    name: user.name,
    imageUrl: null,  // No image field in DB currently
    role: user.role,
    verified: user.verified,
    phone: user.phone,
    expenseTrackerAllowed: user.expenseTrackerAllowed,
    bkashTrackerAllowed: user.bkashTrackerAllowed,
    revenueProAllowed: user.revenueProAllowed,
    downloadAllowed: user.downloadAllowed,
    // Mimic Clerk's emailAddresses structure
    emailAddresses: [{ emailAddress: user.email }],
    publicMetadata: { role: user.role?.toLowerCase() === "admin" ? "admin" : "user" },
  };
});

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password required");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.password) {
          throw new Error("Invalid email or password");
        }

        const isValid = await bcrypt.compare(credentials.password, user.password);

        if (!isValid) {
          throw new Error("Invalid email or password");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return false;

      // For Google sign-in, check/create user
      if (account?.provider === "google") {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email },
        });

        if (!existingUser) {
          // New user - create account
          try {
            await prisma.user.create({
              data: {
                id: `google_${account.providerAccountId}`,
                email: user.email,
                name: user.name || "User",
                verified: true,
              },
            });
          } catch (error) {
            console.error("Error creating user:", error);
            return false;
          }
        }
      }

      return true;
    },
    async redirect({ url, baseUrl }) {
      // If it's a relative callback URL, check user role and redirect accordingly
      if (url.startsWith("/") || url.startsWith(baseUrl)) {
        // We'll handle the actual role-based redirect in the session callback
        // or via middleware. For now, return the dashboard
        return `${baseUrl}/dashboard`;
      }
      return baseUrl;
    },
    async session({ session, token }) {
      if (session.user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: session.user.email },
        });
        if (dbUser) {
          session.user.id = dbUser.id;
          session.user.role = dbUser.role;
          session.user.verified = dbUser.verified;
        }
      }
      return session;
    },
    async jwt({ token, user, trigger }) {
      // On initial sign in, fetch user role
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
        }
      }
      return token;
    },
  },
  pages: {
    signIn: "/sign-in",
    error: "/sign-in",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

// Helper function to get redirect URL based on role
export function getDashboardUrl(role: string): string {
  if (role === "admin") {
    return "/dashboard/admin";
  }
  return "/dashboard/user";
}
