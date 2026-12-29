// Old address, kept so shared links still work.
import { redirect } from "next/navigation";

export default function Moved() {
  redirect("/about");
}
