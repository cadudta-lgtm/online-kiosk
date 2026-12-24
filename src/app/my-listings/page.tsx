import { redirect } from "next/navigation";

// "My listings" agora faz parte do painel do vendedor.
export default function MyListings() {
  redirect("/dashboard#listings");
}
