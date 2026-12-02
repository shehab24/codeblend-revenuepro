import { SignUp } from "@clerk/nextjs";
import { authAppearance } from "../../clerkAppearance";

export default function SignUpPage() {
  return <SignUp fallbackRedirectUrl="/dashboard" appearance={authAppearance} />;
}
