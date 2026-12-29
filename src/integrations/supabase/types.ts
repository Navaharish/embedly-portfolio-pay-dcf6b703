export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      content_drafts: {
        Row: {
          content: NonNullable<Json>
          page_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          page_key: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          page_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_publications: {
        Row: {
          content: NonNullable<Json>
          page_key: string
          published_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          page_key: string
          published_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          page_key?: string
          published_at?: string
        }
        Relationships: []
      }
      enrollments: {
        Row: {
          course: string
          created_at: string
          id: string
          seat_number: number | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          course?: string
          created_at?: string
          id?: string
          seat_number?: number | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          course?: string
          created_at?: string
          id?: string
          seat_number?: number | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enrollments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      grievances: {
        Row: {
          category: string
          created_at: string
          description: string
          email: string
          full_name: string
          id: string
          internal_notes: string | null
          reference: string
          resolved_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description: string
          email: string
          full_name: string
          id?: string
          internal_notes?: string | null
          reference: string
          resolved_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          email?: string
          full_name?: string
          id?: string
          internal_notes?: string | null
          reference?: string
          resolved_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_reviews: {
        Row: {
          amount_paise: number
          created_at: string
          currency: string
          event_type: string
          id: string
          is_test: boolean
          payer_email: string | null
          razorpay_payment_id: string
          reason: string
          registration_id: string | null
          resolution_note: string | null
          review_status: string
          reviewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paise: number
          created_at?: string
          currency: string
          event_type: string
          id?: string
          is_test?: boolean
          payer_email?: string | null
          razorpay_payment_id: string
          reason: string
          registration_id?: string | null
          resolution_note?: string | null
          review_status?: string
          reviewed_at?: string | null
        }
        Update: {
          amount_paise?: number
          created_at?: string
          currency?: string
          event_type?: string
          id?: string
          is_test?: boolean
          payer_email?: string | null
          razorpay_payment_id?: string
          reason?: string
          registration_id?: string | null
          resolution_note?: string | null
          review_status?: string
          reviewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_reviews_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_paise: number | null
          created_at: string
          currency: string
          id: string
          method: string | null
          paid_at: string
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          razorpay_payment_link_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_paise?: number | null
          created_at?: string
          currency?: string
          id?: string
          method?: string | null
          paid_at?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_payment_link_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount_paise?: number | null
          created_at?: string
          currency?: string
          id?: string
          method?: string | null
          paid_at?: string
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          razorpay_payment_link_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      refund_requests: {
        Row: {
          course_name: string
          created_at: string
          email: string
          explanation: string | null
          full_name: string
          id: string
          internal_notes: string | null
          payment_reference: string
          reason: string
          reference: string
          resolved_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_name: string
          created_at?: string
          email: string
          explanation?: string | null
          full_name: string
          id?: string
          internal_notes?: string | null
          payment_reference: string
          reason: string
          reference: string
          resolved_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          course_name?: string
          created_at?: string
          email?: string
          explanation?: string | null
          full_name?: string
          id?: string
          internal_notes?: string | null
          payment_reference?: string
          reason?: string
          reference?: string
          resolved_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      registrations: {
        Row: {
          age_confirmed_at: string | null
          amount_inr: number
          city: string | null
          college: string
          course_communications_consent_at: string | null
          created_at: string
          department: string
          email: string
          experience: string | null
          full_name: string
          id: string
          interest: string | null
          is_test: boolean
          kit_status: string | null
          location: string
          marketing_consent: boolean | null
          marketing_consent_at: string | null
          paid_at: string | null
          payment_status: string
          phone: string
          plan: string
          preferred_location: string | null
          privacy_notice_version: string | null
          program: string
          razorpay_payment_id: string | null
          registration_consent_at: string | null
          state: string | null
          whatsapp: string | null
          with_kit: boolean
          year_of_study: string
        }
        ComputedFields: never
        Insert: {
          age_confirmed_at?: string | null
          amount_inr: number
          city?: string | null
          college: string
          course_communications_consent_at?: string | null
          created_at?: string
          department: string
          email: string
          experience?: string | null
          full_name: string
          id?: string
          interest?: string | null
          is_test?: boolean
          kit_status?: string | null
          location: string
          marketing_consent?: boolean | null
          marketing_consent_at?: string | null
          paid_at?: string | null
          payment_status?: string
          phone: string
          plan: string
          preferred_location?: string | null
          privacy_notice_version?: string | null
          program?: string
          razorpay_payment_id?: string | null
          registration_consent_at?: string | null
          state?: string | null
          whatsapp?: string | null
          with_kit?: boolean
          year_of_study: string
        }
        Update: {
          age_confirmed_at?: string | null
          amount_inr?: number
          city?: string | null
          college?: string
          course_communications_consent_at?: string | null
          created_at?: string
          department?: string
          email?: string
          experience?: string | null
          full_name?: string
          id?: string
          interest?: string | null
          is_test?: boolean
          kit_status?: string | null
          location?: string
          marketing_consent?: boolean | null
          marketing_consent_at?: string | null
          paid_at?: string | null
          payment_status?: string
          phone?: string
          plan?: string
          preferred_location?: string | null
          privacy_notice_version?: string | null
          program?: string
          razorpay_payment_id?: string | null
          registration_consent_at?: string | null
          state?: string | null
          whatsapp?: string | null
          with_kit?: boolean
          year_of_study?: string
        }
        Relationships: []
      }
      request_audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: string
          new_status: string | null
          old_status: string | null
          request_id: string
          request_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: string
          new_status?: string | null
          old_status?: string | null
          request_id: string
          request_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: string
          new_status?: string | null
          old_status?: string | null
          request_id?: string
          request_type?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "student"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "student"],
    },
  },
} as const
