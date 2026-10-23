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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      innovation: {
        Row: {
          created_at: string
          feedback_improvements: number
          id: number
          innovation_explanation: number
          pride_enthusiasm: number
          problem_definition: number
          project_plan: number
          research: number
          scorer_id: string
          sharing_solution: number
          solution_impact: number
          solution_model: number
          team_involvement: number
          team_number: number
          total_innovation_score: number | null
        }
        Insert: {
          created_at?: string
          feedback_improvements: number
          id?: number
          innovation_explanation: number
          pride_enthusiasm: number
          problem_definition: number
          project_plan: number
          research: number
          scorer_id: string
          sharing_solution: number
          solution_impact: number
          solution_model: number
          team_involvement: number
          team_number: number
          total_innovation_score?: number | null
        }
        Update: {
          created_at?: string
          feedback_improvements?: number
          id?: number
          innovation_explanation?: number
          pride_enthusiasm?: number
          problem_definition?: number
          project_plan?: number
          research?: number
          scorer_id?: string
          sharing_solution?: number
          solution_impact?: number
          solution_model?: number
          team_involvement?: number
          team_number?: number
          total_innovation_score?: number | null
        }
        Relationships: []
      }
      match_reports: {
        Row: {
          created_at: string
          id: number
          mission_01: number
          mission_02: number
          mission_03: number
          mission_04_katydid_removed: boolean
          mission_04_leaves: number
          mission_05: number
          mission_05_connection: boolean
          mission_06: number
          mission_07: number
          mission_08: boolean
          mission_09_camera_deployed: boolean
          mission_09_platform_raised: boolean
          mission_09_seed_removed: boolean
          mission_10_snail_intact: boolean
          mission_10_spider_intact: boolean
          mission_11: boolean
          mission_12_cane_raised: boolean
          mission_12_support_tie: boolean
          mission_13: boolean
          mission_14_contained: number
          mission_14_touching_mat: number
          mission_15_compost_hatch: boolean
          mission_15_env_bonus: number
          mission_15_garden_skylight: boolean
          mission_15_nesting_canopy: boolean
          precision_tokens_remaining: number
          score: number
          scorer_id: string
          team_number: number
        }
        Insert: {
          created_at?: string
          id?: never
          mission_01?: number
          mission_02?: number
          mission_03?: number
          mission_04_katydid_removed?: boolean
          mission_04_leaves?: number
          mission_05?: number
          mission_05_connection?: boolean
          mission_06?: number
          mission_07?: number
          mission_08?: boolean
          mission_09_camera_deployed?: boolean
          mission_09_platform_raised?: boolean
          mission_09_seed_removed?: boolean
          mission_10_snail_intact?: boolean
          mission_10_spider_intact?: boolean
          mission_11?: boolean
          mission_12_cane_raised?: boolean
          mission_12_support_tie?: boolean
          mission_13?: boolean
          mission_14_contained?: number
          mission_14_touching_mat?: number
          mission_15_compost_hatch?: boolean
          mission_15_env_bonus?: number
          mission_15_garden_skylight?: boolean
          mission_15_nesting_canopy?: boolean
          precision_tokens_remaining?: number
          score?: number
          scorer_id?: string
          team_number: number
        }
        Update: {
          created_at?: string
          id?: never
          mission_01?: number
          mission_02?: number
          mission_03?: number
          mission_04_katydid_removed?: boolean
          mission_04_leaves?: number
          mission_05?: number
          mission_05_connection?: boolean
          mission_06?: number
          mission_07?: number
          mission_08?: boolean
          mission_09_camera_deployed?: boolean
          mission_09_platform_raised?: boolean
          mission_09_seed_removed?: boolean
          mission_10_snail_intact?: boolean
          mission_10_spider_intact?: boolean
          mission_11?: boolean
          mission_12_cane_raised?: boolean
          mission_12_support_tie?: boolean
          mission_13?: boolean
          mission_14_contained?: number
          mission_14_touching_mat?: number
          mission_15_compost_hatch?: boolean
          mission_15_env_bonus?: number
          mission_15_garden_skylight?: boolean
          mission_15_nesting_canopy?: boolean
          precision_tokens_remaining?: number
          score?: number
          scorer_id?: string
          team_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "match_reports_scorer_id_fkey"
            columns: ["scorer_id"]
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
          id: string
          name: string
          role: Database["public"]["Enums"]["user_role"]
          username: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          id: string
          name: string
          role?: Database["public"]["Enums"]["user_role"]
          username: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          role?: Database["public"]["Enums"]["user_role"]
          username?: string
        }
        Relationships: []
      }
      robot: {
        Row: {
          attachments_purpose: number
          building_coding_resources: number
          code_sensor_use: number
          created_at: string
          id: number
          mission_strategy: number
          process_lessons_learned: number
          robot_code_testing: number
          robot_pride_enthusiasm: number
          scorer_id: string
          team_building_coding_skills: number
          team_design_contributions: number
          team_number: number
          testing_improvements: number
          total_robot_score: number | null
        }
        Insert: {
          attachments_purpose: number
          building_coding_resources: number
          code_sensor_use: number
          created_at?: string
          id?: number
          mission_strategy: number
          process_lessons_learned: number
          robot_code_testing: number
          robot_pride_enthusiasm: number
          scorer_id: string
          team_building_coding_skills: number
          team_design_contributions: number
          team_number: number
          testing_improvements: number
          total_robot_score?: number | null
        }
        Update: {
          attachments_purpose?: number
          building_coding_resources?: number
          code_sensor_use?: number
          created_at?: string
          id?: number
          mission_strategy?: number
          process_lessons_learned?: number
          robot_code_testing?: number
          robot_pride_enthusiasm?: number
          scorer_id?: string
          team_building_coding_skills?: number
          team_design_contributions?: number
          team_number?: number
          testing_improvements?: number
          total_robot_score?: number | null
        }
        Relationships: []
      }
      teams: {
        Row: {
          created_at: string
          team_name: string | null
          team_number: number
        }
        Insert: {
          created_at?: string
          team_name?: string | null
          team_number: number
        }
        Update: {
          created_at?: string
          team_name?: string | null
          team_number?: number
        }
        Relationships: []
      }
    }
    Views: {
      admin_leaderboard: {
        Row: {
          average_match_score: number | null
          core_values_rank: number | null
          core_values_score: number | null
          highest_match_score: number | null
          innovation_rank: number | null
          innovation_score: number | null
          match_count: number | null
          overall_rank: number | null
          overall_rank_sum: number | null
          robot_design_rank: number | null
          robot_design_score: number | null
          robot_match_rank: number | null
          team_name: string | null
          team_number: number | null
        }
        Relationships: []
      }
      core_values: {
        Row: {
          attachments_purpose: number | null
          building_coding_resources: number | null
          code_sensor_use: number | null
          feedback_improvements: number | null
          innovation_explanation: number | null
          mission_strategy: number | null
          pride_enthusiasm: number | null
          problem_definition: number | null
          process_lessons_learned: number | null
          project_plan: number | null
          research: number | null
          robot_code_testing: number | null
          robot_pride_enthusiasm: number | null
          sharing_solution: number | null
          solution_impact: number | null
          solution_model: number | null
          team_building_coding_skills: number | null
          team_design_contributions: number | null
          team_involvement: number | null
          team_number: number | null
          testing_improvements: number | null
          total_core_value_score: number | null
          total_innovation_score: number | null
        }
        Relationships: []
      }
      public_leaderboard: {
        Row: {
          average_match_score: number | null
          highest_match_score: number | null
          leaderboard_rank: number | null
          match_count: number | null
          team_name: string | null
          team_number: number | null
          total_core_value_score: number | null
          total_innovation_score: number | null
          total_robot_score: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      compute_match_score: {
        Args: { r: Database["public"]["Tables"]["match_reports"]["Row"] }
        Returns: number
      }
      current_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      email_for_username: { Args: { p_username: string }; Returns: string }
    }
    Enums: {
      user_role: "viewer" | "scorer" | "admin"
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
      user_role: ["viewer", "scorer", "admin"],
    },
  },
} as const
