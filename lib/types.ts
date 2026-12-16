export type TrialStatus = "active" | "cancelled" | "expired";
export type Trial = { id: string; service_name: string; trial_end_date: string; renewal_price: number | null; currency: string; cancel_url: string | null; status: TrialStatus; reminder_sent: boolean; };
