import type { Metadata } from "next";
import { FreshOnVisit } from "@/components/FreshOnVisit";
import { SignupForm } from "./SignupForm";

export const metadata: Metadata = { title: "회원가입" };

export default function SignupPage() {
  return (
    <FreshOnVisit>
      <SignupForm />
    </FreshOnVisit>
  );
}
