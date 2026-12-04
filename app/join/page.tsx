import AuthForm from "@/components/AuthForm";

/** Study sign-up link: like /register, plus city/country and the study onboarding (only while STUDY_MODE=on) */
export default function JoinPage() {
  return <AuthForm mode="register" studyLink />;
}
