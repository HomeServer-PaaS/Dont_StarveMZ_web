import type { Metadata } from "next";
import { FreshOnVisit } from "@/components/FreshOnVisit";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "로그인" };

export default function LoginPage() {
  return (
    <FreshOnVisit>
      <LoginForm />
    </FreshOnVisit>
  );
}
