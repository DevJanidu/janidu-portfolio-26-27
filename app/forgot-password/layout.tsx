import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Reset Password — JaniduDev Admin",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
