import AuthCard from "@/components/auth/auth-card";
import RegistrationForm from "@/components/auth/registration-form";

export const metadata = { title: "Create your account" };

export default function RegisterPage() {
  return (
    <AuthCard mode="register">
      <RegistrationForm />
    </AuthCard>
  );
}
