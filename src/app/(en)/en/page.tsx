import { Home } from "@/components/pages/Home";

// Release numbers on the project cards refresh hourly.
export const revalidate = 3600;

export default function Page() {
  return <Home locale="en" />;
}
