import Shell from "@/components/layout/AppShell";

export default function Layout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <Shell>{children}</Shell>;
}
