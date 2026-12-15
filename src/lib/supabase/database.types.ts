/**
 * Mirrors supabase/migrations. Regenerate from the live schema with `npm run db:types`
 * (requires the Supabase CLI and `supabase link`).
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];


export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          company: string | null;
          stripe_customer_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          company?: string | null;
          stripe_customer_id?: string | null;
        };
        Update: {
          email?: string;
          full_name?: string | null;
          company?: string | null;
          stripe_customer_id?: string | null;
        };
        Relationships: [];
      };
      scoping_requests: {
        Row: {
          id: string;
          user_id: string | null;
          email: string;
          company: string;
          focus_area: string;
          status: string;
          created_at: string;
        };
        Insert: {
          user_id?: string | null;
          email: string;
          company: string;
          focus_area: string;
          status?: string;
        };
        Update: { status?: string };
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          status: string;
          amount: number;
          currency: string;
          description: string | null;
          receipt_url: string | null;
          stripe_checkout_session_id: string | null;
          stripe_invoice_id: string | null;
          stripe_payment_intent_id: string | null;
          created_at: string;
        };
        Insert: {
          user_id: string;
          kind: string;
          status?: string;
          amount: number;
          currency: string;
          description?: string | null;
          receipt_url?: string | null;
          stripe_checkout_session_id?: string | null;
          stripe_invoice_id?: string | null;
          stripe_payment_intent_id?: string | null;
        };
        Update: { status?: string; receipt_url?: string | null };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          status: string;
          price_id: string | null;
          current_period_end: string | null;
          cancel_at_period_end: boolean;
          canceled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          user_id: string;
          status: string;
          price_id?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          canceled_at?: string | null;
        };
        Update: {
          status?: string;
          price_id?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          canceled_at?: string | null;
        };
        Relationships: [];
      };
      stripe_events: {
        Row: { id: string; type: string; processed_at: string };
        Insert: { id: string; type: string };
        Update: never;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

