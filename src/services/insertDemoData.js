import toast from "react-hot-toast";
import { supabase } from "../services/supabase";
import { DEMO_TRANSACTIONS } from "../demo";

export async function insertDemoTransactions() {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (!user) throw new toast.error("❌ User not logged in");
  if (authError) throw new toast.error("❌ Auth error: " + authError.message);
  // Removing the announcement of demo transactions for April-December 2025
  const { error: deleteError } = await supabase
    .from("transactions")
    .delete()
    .match({ user_id: user.id }) // To remove all demo data, comment out the lines below gte, lte
    .gte("date", "2025-04-01")
    .lte("date", "2026-12-31");

  if (deleteError) {
    toast.error("❌ Delete error");
    console.error(deleteError);
    return;
  }

  const payload = DEMO_TRANSACTIONS.map(t => ({
    ...t, user_id: user.id,
  }));

  const { error } = await supabase.from("transactions").insert(payload);

  if (error) {
    toast.error("❌ Insert demo error");
    console.error(error);
    return;
  }

  toast.success("✅ Demo transactions inserted");
}