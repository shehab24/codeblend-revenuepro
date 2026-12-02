import { SignIn } from "@clerk/nextjs";
import { authAppearance } from "../../clerkAppearance";

export default function SignInPage() {
  return <SignIn fallbackRedirectUrl="/dashboard" appearance={authAppearance} />;
}
