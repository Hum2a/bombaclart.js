import { toast } from "sonner";

/** Copy text and toast the result. Clipboard can be blocked outside a secure click. */
export async function copyText(text: string, success: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(success);
    return true;
  } catch {
    toast.error("Could not copy. Select the text and copy it yourself.");
    return false;
  }
}
