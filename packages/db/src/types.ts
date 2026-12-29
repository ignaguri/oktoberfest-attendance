export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      achievement_events: {
        Row: {
          achievement_id: string
          created_at: string
          festival_id: string | null
          group_notified_at: string | null
          id: string
          rarity: Database["public"]["Enums"]["achievement_rarity_enum"]
          user_id: string
          user_notified_at: string | null
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          created_at?: string
          festival_id?: string | null
          group_notified_at?: string | null
          id?: string
          rarity: Database["public"]["Enums"]["achievement_rarity_enum"]
          user_id: string
          user_notified_at?: string | null
        }
        Update: {
          achievement_id?: string
          created_at?: string
          festival_id?: string | null
          group_notified_at?: string | null
          id?: string
          rarity?: Database["public"]["Enums"]["achievement_rarity_enum"]
          user_id?: string
          user_notified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "achievement_events_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "achievement_events_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "achievement_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "achievement_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      achievements: {
        Row: {
          category: Database["public"]["Enums"]["achievement_category_enum"]
          conditions: NonNullable<Json>
          created_at: string
          description: string
          icon: string
          id: string
          is_active: boolean
          name: string
          points: number
          scope: string | null
          series_id: string | null
          slug: string | null
          tier: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: Database["public"]["Enums"]["achievement_category_enum"]
          conditions?: NonNullable<Json>
          created_at?: string
          description: string
          icon: string
          id?: string
          is_active?: boolean
          name: string
          points?: number
          scope?: string | null
          series_id?: string | null
          slug?: string | null
          tier?: number | null
          updated_at?: string
        }
        Update: {
          category?: Database["public"]["Enums"]["achievement_category_enum"]
          conditions?: NonNullable<Json>
          created_at?: string
          description?: string
          icon?: string
          id?: string
          is_active?: boolean
          name?: string
          points?: number
          scope?: string | null
          series_id?: string | null
          slug?: string | null
          tier?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      attendances: {
        Row: {
          beer_count: number
          created_at: string | null
          date: string
          festival_id: string
          id: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          beer_count?: number
          created_at?: string | null
          date: string
          festival_id: string
          id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          beer_count?: number
          created_at?: string | null
          date?: string
          festival_id?: string
          id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attendances_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      beer_pictures: {
        Row: {
          attendance_id: string
          created_at: string
          id: string
          picture_url: string
          user_id: string
          visibility: Database["public"]["Enums"]["photo_visibility_enum"]
        }
        ComputedFields: never
        Insert: {
          attendance_id: string
          created_at?: string
          id?: string
          picture_url: string
          user_id: string
          visibility?: Database["public"]["Enums"]["photo_visibility_enum"]
        }
        Update: {
          attendance_id?: string
          created_at?: string
          id?: string
          picture_url?: string
          user_id?: string
          visibility?: Database["public"]["Enums"]["photo_visibility_enum"]
        }
        Relationships: [
          {
            foreignKeyName: "beer_pictures_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendance_with_totals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "beer_pictures_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "beer_pictures_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "beer_pictures_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      consumptions: {
        Row: {
          attendance_id: string
          base_price_cents: number
          created_at: string
          drink_name: string | null
          drink_type: Database["public"]["Enums"]["drink_type"]
          id: string
          idempotency_key: string | null
          price_paid_cents: number
          recorded_at: string
          tent_id: string | null
          tip_cents: number | null
          updated_at: string
          volume_ml: number | null
        }
        ComputedFields: never
        Insert: {
          attendance_id: string
          base_price_cents: number
          created_at?: string
          drink_name?: string | null
          drink_type?: Database["public"]["Enums"]["drink_type"]
          id?: string
          idempotency_key?: string | null
          price_paid_cents: number
          recorded_at?: string
          tent_id?: string | null
          tip_cents?: never
          updated_at?: string
          volume_ml?: number | null
        }
        Update: {
          attendance_id?: string
          base_price_cents?: number
          created_at?: string
          drink_name?: string | null
          drink_type?: Database["public"]["Enums"]["drink_type"]
          id?: string
          idempotency_key?: string | null
          price_paid_cents?: number
          recorded_at?: string
          tent_id?: string | null
          tip_cents?: never
          updated_at?: string
          volume_ml?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "consumptions_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendance_with_totals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumptions_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consumptions_tent_id_fkey"
            columns: ["tent_id"]
            isOneToOne: false
            referencedRelation: "tents"
            referencedColumns: ["id"]
          },
        ]
      }
      day_plan_companions: {
        Row: {
          created_at: string | null
          group_id: string | null
          id: string
          plan_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          group_id?: string | null
          id?: string
          plan_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          group_id?: string | null
          id?: string
          plan_id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "day_plan_companions_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_plan_companions_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
          {
            foreignKeyName: "day_plan_companions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "day_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_plan_companions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "day_plan_companions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      day_plan_overlap_notifications: {
        Row: {
          actor_id: string
          created_at: string
          date: string
          festival_id: string
          recipient_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          date: string
          festival_id: string
          recipient_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          date?: string
          festival_id?: string
          recipient_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "day_plan_overlap_notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "day_plan_overlap_notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_plan_overlap_notifications_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_plan_overlap_notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "day_plan_overlap_notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      day_plans: {
        Row: {
          auto_checkin: boolean | null
          created_at: string | null
          date: string
          end_at: string | null
          feed_at: string
          festival_id: string
          id: string
          kind: string
          note: string | null
          processed_at: string | null
          prompt_sent_at: string | null
          reminder_offset_minutes: number | null
          reminder_sent_at: string | null
          start_at: string | null
          status: string | null
          tent_id: string | null
          updated_at: string | null
          user_id: string
          visible_to_groups: boolean
        }
        ComputedFields: never
        Insert: {
          auto_checkin?: boolean | null
          created_at?: string | null
          date: string
          end_at?: string | null
          feed_at?: string
          festival_id: string
          id?: string
          kind: string
          note?: string | null
          processed_at?: string | null
          prompt_sent_at?: string | null
          reminder_offset_minutes?: number | null
          reminder_sent_at?: string | null
          start_at?: string | null
          status?: string | null
          tent_id?: string | null
          updated_at?: string | null
          user_id: string
          visible_to_groups?: boolean
        }
        Update: {
          auto_checkin?: boolean | null
          created_at?: string | null
          date?: string
          end_at?: string | null
          feed_at?: string
          festival_id?: string
          id?: string
          kind?: string
          note?: string | null
          processed_at?: string | null
          prompt_sent_at?: string | null
          reminder_offset_minutes?: number | null
          reminder_sent_at?: string | null
          start_at?: string | null
          status?: string | null
          tent_id?: string | null
          updated_at?: string | null
          user_id?: string
          visible_to_groups?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "day_plans_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_plans_tent_id_fkey"
            columns: ["tent_id"]
            isOneToOne: false
            referencedRelation: "tents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "day_plans_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      day_start_notifications: {
        Row: {
          actor_id: string
          created_at: string
          date: string
          festival_id: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          date: string
          festival_id: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          date?: string
          festival_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "day_start_notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "day_start_notifications_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "day_start_notifications_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      drink_type_prices: {
        Row: {
          created_at: string
          drink_type: Database["public"]["Enums"]["drink_type"]
          festival_id: string | null
          festival_tent_id: string | null
          id: string
          price_cents: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          drink_type: Database["public"]["Enums"]["drink_type"]
          festival_id?: string | null
          festival_tent_id?: string | null
          id?: string
          price_cents: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          drink_type?: Database["public"]["Enums"]["drink_type"]
          festival_id?: string | null
          festival_tent_id?: string | null
          id?: string
          price_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "drink_type_prices_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "drink_type_prices_festival_tent_id_fkey"
            columns: ["festival_tent_id"]
            isOneToOne: false
            referencedRelation: "festival_tents"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          app_version: string | null
          created_at: string
          day: string | null
          festival_id: string | null
          id: string
          kind: string
          locale: string | null
          message: string | null
          platform: string | null
          rating: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          created_at?: string
          day?: string | null
          festival_id?: string | null
          id?: string
          kind: string
          locale?: string | null
          message?: string | null
          platform?: string | null
          rating?: number | null
          user_id: string
        }
        Update: {
          app_version?: string | null
          created_at?: string
          day?: string | null
          festival_id?: string | null
          id?: string
          kind?: string
          locale?: string | null
          message?: string | null
          platform?: string | null
          rating?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback_prompts: {
        Row: {
          created_at: string
          day: string
          festival_id: string
          outcome: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          festival_id: string
          outcome: string
          user_id: string
        }
        Update: {
          created_at?: string
          day?: string
          festival_id?: string
          outcome?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_prompts_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feedback_prompts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "feedback_prompts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      festival_group_standings: {
        Row: {
          computed_at: string
          criteria_id: number
          festival_id: string
          group_id: string
          member_count: number
          rank: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          criteria_id: number
          festival_id: string
          group_id: string
          member_count: number
          rank: number
          user_id: string
        }
        Update: {
          computed_at?: string
          criteria_id?: number
          festival_id?: string
          group_id?: string
          member_count?: number
          rank?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "festival_group_standings_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festival_group_standings_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festival_group_standings_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
        ]
      }
      festival_official_stats: {
        Row: {
          curious_finds: NonNullable<Json>
          festival_id: string
          lost_items: number | null
          mass_served: number | null
          mugs_confiscated: number | null
          source_url: string | null
          updated_at: string
          visitors: number | null
        }
        ComputedFields: never
        Insert: {
          curious_finds?: NonNullable<Json>
          festival_id: string
          lost_items?: number | null
          mass_served?: number | null
          mugs_confiscated?: number | null
          source_url?: string | null
          updated_at?: string
          visitors?: number | null
        }
        Update: {
          curious_finds?: NonNullable<Json>
          festival_id?: string
          lost_items?: number | null
          mass_served?: number | null
          mugs_confiscated?: number | null
          source_url?: string | null
          updated_at?: string
          visitors?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "festival_official_stats_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: true
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      festival_tents: {
        Row: {
          beer_price: number | null
          beer_price_cents: number | null
          created_at: string | null
          festival_id: string
          id: string
          tent_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          beer_price?: number | null
          beer_price_cents?: number | null
          created_at?: string | null
          festival_id: string
          id?: string
          tent_id: string
          updated_at?: string | null
        }
        Update: {
          beer_price?: number | null
          beer_price_cents?: number | null
          created_at?: string | null
          festival_id?: string
          id?: string
          tent_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "festival_tents_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festival_tents_tent_id_fkey"
            columns: ["tent_id"]
            isOneToOne: false
            referencedRelation: "tents"
            referencedColumns: ["id"]
          },
        ]
      }
      festivals: {
        Row: {
          beer_cost: number | null
          created_at: string
          default_beer_price_cents: number | null
          description: string | null
          end_date: string
          festival_type: Database["public"]["Enums"]["festival_type_enum"]
          id: string
          is_active: boolean
          latitude: number | null
          location: string
          longitude: number | null
          map_url: string | null
          name: string
          short_name: string
          start_date: string
          status: Database["public"]["Enums"]["festival_status_enum"]
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          beer_cost?: number | null
          created_at?: string
          default_beer_price_cents?: number | null
          description?: string | null
          end_date: string
          festival_type: Database["public"]["Enums"]["festival_type_enum"]
          id?: string
          is_active?: boolean
          latitude?: number | null
          location: string
          longitude?: number | null
          map_url?: string | null
          name: string
          short_name: string
          start_date: string
          status: Database["public"]["Enums"]["festival_status_enum"]
          timezone?: string
          updated_at?: string
        }
        Update: {
          beer_cost?: number | null
          created_at?: string
          default_beer_price_cents?: number | null
          description?: string | null
          end_date?: string
          festival_type?: Database["public"]["Enums"]["festival_type_enum"]
          id?: string
          is_active?: boolean
          latitude?: number | null
          location?: string
          longitude?: number | null
          map_url?: string | null
          name?: string
          short_name?: string
          start_date?: string
          status?: Database["public"]["Enums"]["festival_status_enum"]
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      friendships: {
        Row: {
          addressee_id: string
          created_at: string
          id: string
          requester_id: string
          status: Database["public"]["Enums"]["friendship_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          addressee_id: string
          created_at?: string
          id?: string
          requester_id: string
          status?: Database["public"]["Enums"]["friendship_status"]
          updated_at?: string
        }
        Update: {
          addressee_id?: string
          created_at?: string
          id?: string
          requester_id?: string
          status?: Database["public"]["Enums"]["friendship_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "friendships_addressee_id_fkey"
            columns: ["addressee_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "friendships_addressee_id_fkey"
            columns: ["addressee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "friendships_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_connect_codes: {
        Row: {
          challenge: string
          code: string
          device: string
          expires_at: string
          user_id: string
          wrong_tries: number
        }
        ComputedFields: never
        Insert: {
          challenge: string
          code: string
          device: string
          expires_at: string
          user_id: string
          wrong_tries?: number
        }
        Update: {
          challenge?: string
          code?: string
          device?: string
          expires_at?: string
          user_id?: string
          wrong_tries?: number
        }
        Relationships: [
          {
            foreignKeyName: "game_connect_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "game_connect_codes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_connections: {
        Row: {
          created_at: string
          device: string
          id: string
          key_hash: string
          last_used_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device: string
          id?: string
          key_hash: string
          last_used_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device?: string
          id?: string
          key_hash?: string
          last_used_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "game_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_scores: {
        Row: {
          achieved_at: string
          board: string
          garden: string
          points: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achieved_at?: string
          board: string
          garden: string
          points: number
          user_id: string
        }
        Update: {
          achieved_at?: string
          board?: string
          garden?: string
          points?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "game_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_invitations: {
        Row: {
          created_at: string
          group_id: string
          id: string
          invitee_id: string
          inviter_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["group_invitation_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          invitee_id: string
          inviter_id: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["group_invitation_status"]
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          invitee_id?: string
          inviter_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["group_invitation_status"]
        }
        Relationships: [
          {
            foreignKeyName: "group_invitations_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_invitations_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
          {
            foreignKeyName: "group_invitations_invitee_id_fkey"
            columns: ["invitee_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "group_invitations_invitee_id_fkey"
            columns: ["invitee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_invitations_inviter_id_fkey"
            columns: ["inviter_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "group_invitations_inviter_id_fkey"
            columns: ["inviter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_join_requests: {
        Row: {
          created_at: string
          group_id: string
          id: string
          requester_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["group_join_request_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          requester_id: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["group_join_request_status"]
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          requester_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["group_join_request_status"]
        }
        Relationships: [
          {
            foreignKeyName: "group_join_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_join_requests_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
          {
            foreignKeyName: "group_join_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "group_join_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string | null
          id: string
          joined_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          group_id?: string | null
          id?: string
          joined_at?: string | null
          user_id?: string | null
        }
        Update: {
          group_id?: string | null
          id?: string
          joined_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
        ]
      }
      group_messages: {
        Row: {
          content: string
          created_at: string
          festival_id: string
          id: string
          message_type: Database["public"]["Enums"]["group_message_type"]
          pinned: boolean
          updated_at: string
          user_id: string
          visibility: Database["public"]["Enums"]["message_visibility"]
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          festival_id: string
          id?: string
          message_type?: Database["public"]["Enums"]["group_message_type"]
          pinned?: boolean
          updated_at?: string
          user_id: string
          visibility?: Database["public"]["Enums"]["message_visibility"]
        }
        Update: {
          content?: string
          created_at?: string
          festival_id?: string
          id?: string
          message_type?: Database["public"]["Enums"]["group_message_type"]
          pinned?: boolean
          updated_at?: string
          user_id?: string
          visibility?: Database["public"]["Enums"]["message_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "group_messages_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_messages_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "group_messages_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          carried_over_from: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          festival_id: string
          id: string
          invite_token: string | null
          name: string
          password: string
          token_expiration: string | null
          winning_criteria_id: number
        }
        ComputedFields: never
        Insert: {
          carried_over_from?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          festival_id: string
          id?: string
          invite_token?: string | null
          name: string
          password: string
          token_expiration?: string | null
          winning_criteria_id: number
        }
        Update: {
          carried_over_from?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          festival_id?: string
          id?: string
          invite_token?: string | null
          name?: string
          password?: string
          token_expiration?: string | null
          winning_criteria_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "groups_carried_over_from_fkey"
            columns: ["carried_over_from"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_carried_over_from_fkey"
            columns: ["carried_over_from"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
          {
            foreignKeyName: "groups_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_winning_criteria_id_fkey"
            columns: ["winning_criteria_id"]
            isOneToOne: false
            referencedRelation: "winning_criteria"
            referencedColumns: ["id"]
          },
        ]
      }
      live_activity_tokens: {
        Row: {
          apns_environment: string | null
          created_at: string
          date: string
          festival_id: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          apns_environment?: string | null
          created_at?: string
          date: string
          festival_id: string
          id?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          apns_environment?: string | null
          created_at?: string
          date?: string
          festival_id?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_activity_tokens_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      location_points: {
        Row: {
          accuracy: number | null
          created_at: string
          id: string
          latitude: number
          longitude: number
          recorded_at: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          accuracy?: number | null
          created_at?: string
          id?: string
          latitude: number
          longitude: number
          recorded_at?: string
          session_id: string
        }
        Update: {
          accuracy?: number | null
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          recorded_at?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "location_points_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "location_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      location_session_members: {
        Row: {
          created_at: string
          group_id: string
          id: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          session_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "location_session_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "location_session_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
          {
            foreignKeyName: "location_session_members_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "location_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      location_sessions: {
        Row: {
          created_at: string
          expires_at: string
          festival_id: string
          id: string
          is_active: boolean
          share_with_friends: boolean
          started_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          festival_id: string
          id?: string
          is_active?: boolean
          share_with_friends?: boolean
          started_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          festival_id?: string
          id?: string
          is_active?: boolean
          share_with_friends?: boolean
          started_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "location_sessions_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "location_sessions_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "location_sessions_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_rate_limit: {
        Row: {
          created_at: string
          group_id: string | null
          id: string
          notification_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id?: string | null
          id?: string
          notification_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string | null
          id?: string
          notification_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_rate_limit_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_rate_limit_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
          {
            foreignKeyName: "notification_rate_limit_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "notification_rate_limit_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      persona_card_opens: {
        Row: {
          opened_at: string
          persona_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          opened_at?: string
          persona_id: string
          user_id: string
        }
        Update: {
          opened_at?: string
          persona_id?: string
          user_id?: string
        }
        Relationships: []
      }
      photo_comments: {
        Row: {
          content: string
          created_at: string
          group_id: string
          id: string
          photo_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          group_id: string
          id?: string
          photo_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          group_id?: string
          id?: string
          photo_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_comments_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_comments_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
          {
            foreignKeyName: "photo_comments_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "beer_pictures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_comments_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "photo_comments_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_reaction_notifications: {
        Row: {
          created_at: string
          photo_id: string
          reactor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          photo_id: string
          reactor_id: string
        }
        Update: {
          created_at?: string
          photo_id?: string
          reactor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_reaction_notifications_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "beer_pictures"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_reactions: {
        Row: {
          created_at: string
          emoji: string
          group_id: string
          id: string
          photo_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          group_id: string
          id?: string
          photo_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          group_id?: string
          id?: string
          photo_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_reactions_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_reactions_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
          {
            foreignKeyName: "photo_reactions_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "beer_pictures"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_reactions_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "photo_reactions_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_tags: {
        Row: {
          created_at: string
          photo_id: string
          tagged_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          photo_id: string
          tagged_user_id: string
        }
        Update: {
          created_at?: string
          photo_id?: string
          tagged_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_tags_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "beer_pictures"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_uploads: {
        Row: {
          attendance_id: string
          created_at: string
          id: string
          picture_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attendance_id: string
          created_at?: string
          id?: string
          picture_path: string
          user_id: string
        }
        Update: {
          attendance_id?: string
          created_at?: string
          id?: string
          picture_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_uploads_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendance_with_totals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "photo_uploads_attendance_id_fkey"
            columns: ["attendance_id"]
            isOneToOne: false
            referencedRelation: "attendances"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          full_name: string | null
          id: string
          is_super_admin: boolean | null
          preferred_language: string | null
          tip_fixed_amount: number | null
          tip_mode: string
          tutorial_completed: boolean | null
          tutorial_completed_at: string | null
          updated_at: string | null
          username: string | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          full_name?: string | null
          id: string
          is_super_admin?: boolean | null
          preferred_language?: string | null
          tip_fixed_amount?: number | null
          tip_mode?: string
          tutorial_completed?: boolean | null
          tutorial_completed_at?: string | null
          updated_at?: string | null
          username?: string | null
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          full_name?: string | null
          id?: string
          is_super_admin?: boolean | null
          preferred_language?: string | null
          tip_fixed_amount?: number | null
          tip_mode?: string
          tutorial_completed?: boolean | null
          tutorial_completed_at?: string | null
          updated_at?: string | null
          username?: string | null
          website?: string | null
        }
        Relationships: []
      }
      reservations: {
        Row: {
          auto_checkin: boolean
          created_at: string | null
          end_at: string | null
          festival_id: string
          id: string
          note: string | null
          processed_at: string | null
          prompt_sent_at: string | null
          reminder_offset_minutes: number
          reminder_sent_at: string | null
          start_at: string
          status: string
          tent_id: string
          updated_at: string | null
          user_id: string
          visible_to_groups: boolean
        }
        ComputedFields: never
        Insert: {
          auto_checkin?: boolean
          created_at?: string | null
          end_at?: string | null
          festival_id: string
          id?: string
          note?: string | null
          processed_at?: string | null
          prompt_sent_at?: string | null
          reminder_offset_minutes?: number
          reminder_sent_at?: string | null
          start_at: string
          status?: string
          tent_id: string
          updated_at?: string | null
          user_id: string
          visible_to_groups?: boolean
        }
        Update: {
          auto_checkin?: boolean
          created_at?: string | null
          end_at?: string | null
          festival_id?: string
          id?: string
          note?: string | null
          processed_at?: string | null
          prompt_sent_at?: string | null
          reminder_offset_minutes?: number
          reminder_sent_at?: string | null
          start_at?: string
          status?: string
          tent_id?: string
          updated_at?: string | null
          user_id?: string
          visible_to_groups?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "reservations_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_tent_id_fkey"
            columns: ["tent_id"]
            isOneToOne: false
            referencedRelation: "tents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reservations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "reservations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      system_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      tent_crowd_reports: {
        Row: {
          created_at: string
          crowd_level: Database["public"]["Enums"]["crowd_level"]
          festival_id: string
          id: string
          tent_id: string
          user_id: string
          wait_time_minutes: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          crowd_level: Database["public"]["Enums"]["crowd_level"]
          festival_id: string
          id?: string
          tent_id: string
          user_id: string
          wait_time_minutes?: number | null
        }
        Update: {
          created_at?: string
          crowd_level?: Database["public"]["Enums"]["crowd_level"]
          festival_id?: string
          id?: string
          tent_id?: string
          user_id?: string
          wait_time_minutes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tent_crowd_reports_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tent_crowd_reports_tent_id_fkey"
            columns: ["tent_id"]
            isOneToOne: false
            referencedRelation: "tents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tent_crowd_reports_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "tent_crowd_reports_user_id_profiles_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tent_visits: {
        Row: {
          festival_id: string
          id: string
          tent_id: string
          user_id: string
          visit_date: string | null
        }
        ComputedFields: never
        Insert: {
          festival_id: string
          id: string
          tent_id: string
          user_id: string
          visit_date?: string | null
        }
        Update: {
          festival_id?: string
          id?: string
          tent_id?: string
          user_id?: string
          visit_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tent_visits_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tent_visits_tent_id_fkey"
            columns: ["tent_id"]
            isOneToOne: false
            referencedRelation: "tents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tent_visits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "tent_visits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tents: {
        Row: {
          category: string | null
          id: string
          latitude: number | null
          location: unknown
          longitude: number | null
          name: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          id?: string
          latitude?: number | null
          location?: unknown
          longitude?: number | null
          name: string
        }
        Update: {
          category?: string | null
          id?: string
          latitude?: number | null
          location?: unknown
          longitude?: number | null
          name?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          festival_id: string | null
          id: string
          progress: Json | null
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          festival_id?: string | null
          id?: string
          progress?: Json | null
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          festival_id?: string | null
          id?: string
          progress?: Json | null
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      user_active_days: {
        Row: {
          app_version: string | null
          day: string
          first_seen_at: string
          last_seen_at: string
          platform: string | null
          push_permission: string | null
          request_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          app_version?: string | null
          day: string
          first_seen_at?: string
          last_seen_at?: string
          platform?: string | null
          push_permission?: string | null
          request_count?: number
          user_id: string
        }
        Update: {
          app_version?: string | null
          day?: string
          first_seen_at?: string
          last_seen_at?: string
          platform?: string | null
          push_permission?: string | null
          request_count?: number
          user_id?: string
        }
        Relationships: []
      }
      user_group_photo_settings: {
        Row: {
          created_at: string
          group_id: string
          hide_photos_from_group: boolean
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          hide_photos_from_group?: boolean
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          group_id?: string
          hide_photos_from_group?: boolean
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_group_photo_settings_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_group_photo_settings_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["group_id"]
          },
        ]
      }
      user_notification_preferences: {
        Row: {
          achievement_notifications_enabled: boolean | null
          checkin_enabled: boolean | null
          created_at: string | null
          daily_reminder_enabled: boolean
          day_start_enabled: boolean | null
          friend_plans_enabled: boolean | null
          group_join_enabled: boolean | null
          group_notifications_enabled: boolean | null
          id: string
          push_enabled: boolean | null
          reminders_enabled: boolean | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          achievement_notifications_enabled?: boolean | null
          checkin_enabled?: boolean | null
          created_at?: string | null
          daily_reminder_enabled?: boolean
          day_start_enabled?: boolean | null
          friend_plans_enabled?: boolean | null
          group_join_enabled?: boolean | null
          group_notifications_enabled?: boolean | null
          id?: string
          push_enabled?: boolean | null
          reminders_enabled?: boolean | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          achievement_notifications_enabled?: boolean | null
          checkin_enabled?: boolean | null
          created_at?: string | null
          daily_reminder_enabled?: boolean
          day_start_enabled?: boolean | null
          friend_plans_enabled?: boolean | null
          group_join_enabled?: boolean | null
          group_notifications_enabled?: boolean | null
          id?: string
          push_enabled?: boolean | null
          reminders_enabled?: boolean | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_photo_global_settings: {
        Row: {
          created_at: string
          hide_photos_from_all_groups: boolean
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hide_photos_from_all_groups?: boolean
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          hide_photos_from_all_groups?: boolean
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      winning_criteria: {
        Row: {
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: number
          name: string
        }
        Update: {
          id?: number
          name?: string
        }
        Relationships: []
      }
      wrapped_data_cache: {
        Row: {
          created_at: string
          data_version: number
          festival_id: string
          first_viewed_at: string | null
          generated_by: string
          id: string
          updated_at: string
          user_id: string
          wrapped_data: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_version?: number
          festival_id: string
          first_viewed_at?: string | null
          generated_by?: string
          id?: string
          updated_at?: string
          user_id: string
          wrapped_data: NonNullable<Json>
        }
        Update: {
          created_at?: string
          data_version?: number
          festival_id?: string
          first_viewed_at?: string | null
          generated_by?: string
          id?: string
          updated_at?: string
          user_id?: string
          wrapped_data?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "wrapped_data_cache_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wrapped_data_cache_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "wrapped_data_cache_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wrapped_shares: {
        Row: {
          card_data: NonNullable<Json>
          card_kind: string
          created_at: string
          festival_id: string
          id: string
          revoked_at: string | null
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          card_data: NonNullable<Json>
          card_kind: string
          created_at?: string
          festival_id: string
          id?: string
          revoked_at?: string | null
          token?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          card_data?: NonNullable<Json>
          card_kind?: string
          created_at?: string
          festival_id?: string
          id?: string
          revoked_at?: string | null
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wrapped_shares_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      wrapped_views: {
        Row: {
          festival_id: string
          first_viewed_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          festival_id: string
          first_viewed_at?: string
          user_id: string
        }
        Update: {
          festival_id?: string
          first_viewed_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wrapped_views_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      activity_feed: {
        Row: {
          activity_data: Json | null
          activity_time: string | null
          activity_type:
            Database["public"]["Enums"]["activity_type_enum"] | null
          avatar_url: string | null
          festival_id: string | null
          full_name: string | null
          user_id: string | null
          username: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      attendance_with_totals: {
        Row: {
          avg_price_cents: number
          beer_count: number
          created_at: string | null
          date: string
          drink_count: number
          festival_id: string
          id: string
          total_base_cents: number
          total_spent_cents: number
          total_tip_cents: number
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "attendances_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      leaderboard: {
        Row: {
          avatar_url: string | null
          avg_beers: number
          days_attended: number
          full_name: string | null
          group_id: string
          group_name: string
          total_beers: number
          user_id: string
          username: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      tent_crowd_status: {
        Row: {
          avg_wait_minutes: number | null
          crowd_level: Database["public"]["Enums"]["crowd_level"] | null
          festival_id: string
          last_reported_at: string | null
          report_count: number
          tent_id: string
          tent_name: string
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "festival_tents_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "festival_tents_tent_id_fkey"
            columns: ["tent_id"]
            isOneToOne: false
            referencedRelation: "tents"
            referencedColumns: ["id"]
          },
        ]
      }
      user_festival_spending_stats: {
        Row: {
          avg_spent_per_day_cents: number | null
          avg_tip_per_drink_cents: number | null
          days_attended: number
          festival_id: string
          total_base_cents: number
          total_beers: number
          total_drinks: number
          total_spent_cents: number
          total_tips_cents: number
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "attendances_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      user_festival_stats: {
        Row: {
          avg_beers: number | null
          days_attended: number
          festival_id: string
          total_base_cents: number
          total_beers: number
          total_spent_cents: number
          total_tips_cents: number
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "attendances_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
      v_game_bests: {
        Row: {
          achieved_at: string | null
          board: string | null
          garden: string | null
          points: number | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "game_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "game_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      v_user_shared_group_members: {
        Row: {
          festival_id: string
          owner_id: string | null
          viewer_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "fk_user_id"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_user_id"
            columns: ["viewer_id"]
            isOneToOne: false
            referencedRelation: "leaderboard"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "fk_user_id"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_user_id"
            columns: ["viewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "groups_festival_id_fkey"
            columns: ["festival_id"]
            isOneToOne: false
            referencedRelation: "festivals"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      _get_effective_drink_count: {
        Args: { p_attendance_id: string }
        Returns: number
      }
      _get_effective_spend_cents: {
        Args: { p_attendance_id: string }
        Returns: number
      }
      _previous_festival_in_series: {
        Args: { p_festival_id: string; p_user_id: string }
        Returns: string
      }
      accept_friend_request: {
        Args: { p_friendship_id: string; p_user_id: string }
        Returns: Json
      }
      accept_group_invitation: {
        Args: { p_invitation_id: string }
        Returns: Json
      }
      accept_join_request: { Args: { p_request_id: string }; Returns: Json }
      add_beer_picture: {
        Args: {
          p_attendance_id: string
          p_picture_url: string
          p_user_id: string
          p_visibility?: Database["public"]["Enums"]["photo_visibility_enum"]
        }
        Returns: string
      }
      add_festival_tents: {
        Args: { p_festival_id: string; p_tents: Json }
        Returns: {
          festival_tent_id: string
          tent_id: string
        }[]
      }
      add_or_update_attendance_with_tents: {
        Args: {
          p_beer_count: number
          p_date: string
          p_festival_id: string
          p_tent_ids: string[]
          p_user_id: string
        }
        Returns: {
          attendance_id: string
          tents_changed: boolean
        }[]
      }
      analytics_activation_funnel: {
        Args: { p_from: string; p_platform?: string; p_to: string }
        Returns: {
          step: string
          users: number
        }[]
      }
      analytics_cohort_members: {
        Args: Record<PropertyKey, never>
        Returns: {
          activated: boolean
          activated_7d: boolean
          engaged: boolean
          last_active_day: string
          month: string
          returned: boolean
          user_id: string
        }[]
      }
      analytics_feature_scorecard: {
        Args: { p_festival_id?: string }
        Returns: {
          adopters: number
          attendees: number
          came_back_non_users: number
          came_back_non_users_base: number
          came_back_users: number
          came_back_users_base: number
          feature: string
          returned_non_users: number
          returned_non_users_base: number
          returned_users: number
          returned_users_base: number
        }[]
      }
      analytics_feature_usage: {
        Args: { p_from: string; p_platform?: string; p_to: string }
        Returns: {
          active_users: number
          events: number
          feature: string
          users: number
        }[]
      }
      analytics_festival_retention: {
        Args: Record<PropertyKey, never>
        Returns: {
          attendees: number
          festival_id: string
          festival_name: string
          returned_any: number
          returned_next: number
          start_date: string
        }[]
      }
      analytics_funnel_members: {
        Args: { p_from: string; p_platform?: string; p_to: string }
        Returns: {
          attendance_days: number
          last_active_day: string
          user_id: string
        }[]
      }
      analytics_member_profiles: {
        Args: { p_user_ids: string[] }
        Returns: {
          full_name: string
          last_active_day: string
          signed_up_at: string
          user_id: string
          username: string
        }[]
      }
      analytics_overview: {
        Args: { p_from: string; p_platform?: string; p_to: string }
        Returns: {
          dau: number
          day: string
          mau: number
          wau: number
        }[]
      }
      analytics_record_events: {
        Args: {
          p_app_version?: string
          p_events: Json
          p_platform?: string
          p_user_id: string
        }
        Returns: number
      }
      analytics_scorecard_members: {
        Args: { p_festival_id?: string }
        Returns: {
          came_back: boolean
          feature: string
          festival_id: string
          festival_name: string
          is_user: boolean
          last_active_day: string
          returned: boolean
          successor_started: boolean
          user_id: string
        }[]
      }
      analytics_signup_cohorts: {
        Args: Record<PropertyKey, never>
        Returns: {
          activated: number
          activated_7d: number
          engaged: number
          month: string
          returned: number
          signups: number
        }[]
      }
      analytics_user_timeline: {
        Args: {
          p_cursor_at?: string
          p_cursor_key?: string
          p_kind?: string
          p_limit?: number
          p_user_id: string
        }
        Returns: {
          app_version: string
          cursor_key: string
          festival_id: string
          festival_name: string
          kind: string
          name: string
          occurred_at: string
          platform: string
          props: Json
          session_id: string
        }[]
      }
      calculate_attendance_cost: {
        Args: { p_attendance_id: string }
        Returns: number
      }
      cancel_group_invitation: {
        Args: { p_invitation_id: string }
        Returns: Json
      }
      cancel_join_request: { Args: { p_group_id: string }; Returns: Json }
      check_notification_rate_limit: {
        Args: {
          p_group_id: string
          p_minutes_ago: number
          p_notification_type: string
          p_user_id: string
        }
        Returns: number
      }
      cleanup_old_location_points: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_rate_limit_records: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      connect_game: {
        Args: { p_code: string; p_secret: string }
        Returns: {
          game_key: string
          scores: Json
          status: string
          user_id: string
          username: string
        }[]
      }
      create_game_connect_code: {
        Args: { p_challenge: string; p_device: string }
        Returns: string
      }
      create_group_with_member: {
        Args: {
          p_carried_over_from?: string
          p_festival_id: string
          p_group_name: string
          p_invite_token?: string
          p_password?: string
          p_user_id: string
          p_winning_criteria_id?: number
        }
        Returns: {
          carried_over_from: string
          created_at: string
          created_by: string
          festival_id: string
          group_id: string
          group_name: string
          invite_token: string
          winning_criteria_id: number
        }[]
      }
      decline_friend_request: {
        Args: { p_friendship_id: string; p_user_id: string }
        Returns: Json
      }
      decline_group_invitation: {
        Args: { p_invitation_id: string }
        Returns: Json
      }
      decline_join_request: { Args: { p_request_id: string }; Returns: Json }
      delete_attendance: {
        Args: { p_attendance_id: string }
        Returns: undefined
      }
      disconnect_game: {
        Args: { p_key: string }
        Returns: undefined
      }
      expire_old_location_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      expire_old_locations: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      feed_photo_gallery_group: {
        Args: { p_festival_id: string; p_uploader_id: string }
        Returns: string
      }
      feed_photo_gallery_groups: {
        Args: { p_festival_id: string; p_uploader_ids: string[] }
        Returns: {
          group_id: string
          uploader_id: string
        }[]
      }
      fetch_group_gallery: {
        Args: {
          p_festival_id?: string
          p_group_id: string
          p_viewing_user_id?: string
        }
        Returns: {
          date: string
          full_name: string
          picture_data: Json
          user_id: string
          username: string
        }[]
      }
      game_secret_hash: {
        Args: { p_secret: string }
        Returns: string
      }
      generate_username: {
        Args: { p_email: string; p_full_name: string }
        Returns: string
      }
      get_achievement_leaderboard: {
        Args: { p_festival_id: string }
        Returns: {
          avatar_url: string
          full_name: string
          total_achievements: number
          total_points: number
          user_id: string
          username: string
        }[]
      }
      get_achievement_metrics: {
        Args: { p_festival_id: string; p_user_id: string }
        Returns: Json
      }
      get_day_plan_overlap_recipients: {
        Args: { p_actor_id: string; p_date: string; p_festival_id: string }
        Returns: string[]
      }
      get_day_start_recipients: {
        Args: { p_actor_id: string; p_festival_id: string }
        Returns: string[]
      }
      get_drink_price_cents: {
        Args: {
          p_drink_type?: Database["public"]["Enums"]["drink_type"]
          p_festival_id: string
          p_tent_id?: string
        }
        Returns: number
      }
      get_festival_beer_cost: {
        Args: { p_festival_id: string }
        Returns: number
      }
      get_festival_official_stats: {
        Args: { p_festival_id: string }
        Returns: {
          curious_finds: Json
          lost_items: number
          mass_served: number
          mugs_confiscated: number
          source_festival_id: string
          source_url: string
          stats_year: number
          visitors: number
        }[]
      }
      get_game_scores_by_key: {
        Args: { p_key: string }
        Returns: {
          scores: Json
          user_id: string
          username: string
        }[]
      }
      get_global_leaderboard: {
        Args: { p_festival_id?: string; p_winning_criteria_id: number }
        Returns: {
          avatar_url: string
          avg_beers: number
          days_attended: number
          full_name: string
          group_count: number
          total_beers: number
          user_id: string
          username: string
        }[]
      }
      get_group_achievement_recipients: {
        Args: { p_festival_ids: string[]; p_user_ids: string[] }
        Returns: {
          festival_id: string
          recipient_ids: string[]
          user_id: string
        }[]
      }
      get_group_by_invite_token: {
        Args: { p_token: string }
        Returns: {
          carried_over_from: string
          created_at: string
          created_by: string
          description: string
          festival_id: string
          id: string
          invite_token: string
          name: string
          winning_criteria_id: number
        }[]
      }
      get_group_leaderboard: {
        Args: { p_group_id: string; p_winning_criteria_id: number }
        Returns: {
          avatar_url: string
          avg_beers: number
          days_attended: number
          festival_id: string
          festival_name: string
          full_name: string
          group_id: string
          group_name: string
          longest_streak: number
          tents_visited: number
          total_beers: number
          user_id: string
          username: string
        }[]
      }
      get_nearby_group_members: {
        Args: {
          input_festival_id: string
          input_user_id: string
          radius_meters?: number
        }
        Returns: {
          avatar_url: string
          distance_meters: number
          full_name: string
          group_names: string[]
          last_updated: string
          latitude: number
          longitude: number
          session_id: string
          user_id: string
          username: string
        }[]
      }
      get_nearby_tents: {
        Args: {
          input_festival_id?: string
          input_latitude: number
          input_longitude: number
          radius_meters?: number
        }
        Returns: {
          beer_price: number
          category: string
          distance_meters: number
          latitude: number
          longitude: number
          tent_id: string
          tent_name: string
        }[]
      }
      get_profile_festival_stats: {
        Args: { p_festival_id: string; p_user_id: string }
        Returns: {
          avg_beers: number
          days_attended: number
          total_beers: number
        }[]
      }
      get_user_all_group_photo_settings: {
        Args: { p_user_id: string }
        Returns: {
          group_id: string
          group_name: string
          hide_photos_from_group: boolean
        }[]
      }
      get_user_festival_progress: {
        Args: { p_festival_id: string; p_today?: string }
        Returns: {
          accepted_friends: number
          best_streak: number
          current_streak: number
          groups_this_festival: number
          photos_uploaded: number
          previous_festival_beers: number
          previous_festival_days: number
          previous_festival_name: string
          tents_total: number
          tents_visited: number
        }[]
      }
      get_user_festival_stats: {
        Args: { p_festival_id: string; p_user_id: string }
        Returns: {
          avg_beers: number
          days_attended: number
          favorite_tent: string
          most_expensive_day: number
          total_beers: number
          total_spent: number
        }[]
      }
      get_user_festival_stats_with_positions: {
        Args: { p_festival_id: string; p_user_id: string }
        Returns: {
          days_attended: number
          top_positions: Json
          total_beers: number
        }[]
      }
      get_user_group_photo_settings: {
        Args: { p_group_id: string; p_user_id: string }
        Returns: {
          group_id: string
          hide_photos_from_group: boolean
          user_id: string
        }[]
      }
      get_user_groups: { Args: Record<PropertyKey, never>; Returns: string[] }
      get_user_photo_global_settings: {
        Args: { p_user_id: string }
        Returns: {
          hide_photos_from_all_groups: boolean
          user_id: string
        }[]
      }
      get_user_stats: {
        Args: { input_user_id: string }
        Returns: {
          days_attended: number
          top_positions: Json
          total_beers: number
        }[]
      }
      get_wrapped_data: {
        Args: { p_festival_id: string; p_user_id: string }
        Returns: Json
      }
      get_wrapped_data_cached: {
        Args: { p_festival_id: string; p_user_id: string }
        Returns: Json
      }
      get_wrapped_festivals: {
        Args: Record<PropertyKey, never>
        Returns: {
          end_date: string
          festival_id: string
          name: string
          start_date: string
          unlocks_at: string
          viewed: boolean
        }[]
      }
      get_wrapped_share: {
        Args: { p_token: string }
        Returns: {
          card_data: Json
          card_kind: string
          festival_name: string
        }[]
      }
      get_wrapped_status: {
        Args: { p_festival_id: string }
        Returns: {
          has_attendance: boolean
          is_unlocked: boolean
          unlocks_at: string
        }[]
      }
      invalidate_festival_wrapped_cache: {
        Args: { p_festival_id: string }
        Returns: number
      }
      invalidate_wrapped_cache: {
        Args: { p_festival_id?: string; p_user_id: string }
        Returns: number
      }
      invite_to_group: {
        Args: { p_group_id: string; p_invitee_id: string }
        Returns: Json
      }
      is_friend: { Args: { user1: string; user2: string }; Returns: boolean }
      is_group_member: {
        Args: { group_id: string; user_id: string }
        Returns: boolean
      }
      is_super_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      join_group_with_token: {
        Args: { p_token: string; p_user_id: string }
        Returns: Json
      }
      list_my_group_invitations: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          festival_id: string
          group_id: string
          group_name: string
          id: string
          inviter_avatar_url: string
          inviter_full_name: string
          inviter_id: string
          inviter_username: string
        }[]
      }
      record_notification_rate_limit: {
        Args: {
          p_group_id: string
          p_notification_type: string
          p_user_id: string
        }
        Returns: undefined
      }
      record_user_active_day: {
        Args: {
          p_app_version?: string
          p_platform?: string
          p_push_permission?: string
          p_user_id: string
        }
        Returns: boolean
      }
      refresh_festival_group_standings: {
        Args: { p_festival_id: string }
        Returns: number
      }
      regenerate_wrapped_data_cache: {
        Args: {
          p_admin_user_id?: string
          p_festival_id?: string
          p_user_id?: string
        }
        Returns: number
      }
      renew_group_token: { Args: { p_group_id: string }; Returns: string }
      request_to_join_group: { Args: { p_group_id: string }; Returns: Json }
      rpc_due_reservation_prompts: {
        Args: { p_now: string }
        Returns: {
          festival_id: string
          id: string
          start_at: string
          tent_id: string
          user_id: string
        }[]
      }
      rpc_due_reservation_reminders: {
        Args: { p_now: string }
        Returns: {
          festival_id: string
          id: string
          reminder_offset_minutes: number
          start_at: string
          tent_id: string
          user_id: string
        }[]
      }
      search_groups: {
        Args: { p_festival_id?: string; p_limit?: number; p_name: string }
        Returns: {
          festival_id: string
          id: string
          member_count: number
          name: string
        }[]
      }
      send_friend_request: {
        Args: { p_addressee_id: string; p_requester_id: string }
        Returns: Json
      }
      set_active_festival: {
        Args: { p_festival_id: string }
        Returns: {
          beer_cost: number | null
          created_at: string
          default_beer_price_cents: number | null
          description: string | null
          end_date: string
          festival_type: Database["public"]["Enums"]["festival_type_enum"]
          id: string
          is_active: boolean
          latitude: number | null
          location: string
          longitude: number | null
          map_url: string | null
          name: string
          short_name: string
          start_date: string
          status: Database["public"]["Enums"]["festival_status_enum"]
          timezone: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "festivals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_day_plan_companions: {
        Args: { p_group_ids: string[]; p_plan_id: string; p_user_ids: string[] }
        Returns: undefined
      }
      set_festival_tent_beer_price: {
        Args: { p_beer_price: number; p_festival_id: string; p_tent_id: string }
        Returns: string
      }
      set_photo_tags: {
        Args: { p_photo_id: string; p_user_ids: string[] }
        Returns: string[]
      }
      submit_game_score: {
        Args: { p_board: string; p_garden: string; p_points: number }
        Returns: undefined
      }
      submit_game_score_by_key: {
        Args: {
          p_board: string
          p_garden: string
          p_key: string
          p_points: number
        }
        Returns: boolean
      }
      tier_to_rarity: {
        Args: { p_tier: number }
        Returns: Database["public"]["Enums"]["achievement_rarity_enum"]
      }
      trigger_reservation_notifications: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_personal_attendance_with_tents: {
        Args: {
          p_attendance_id?: string
          p_beer_count: number
          p_date: string
          p_festival_id: string
          p_tent_ids: string[]
          p_user_id: string
        }
        Returns: {
          attendance_id: string
          tents_added: string[]
          tents_removed: string[]
        }[]
      }
      update_user_group_photo_settings: {
        Args: {
          p_group_id: string
          p_hide_photos_from_group: boolean
          p_user_id: string
        }
        Returns: undefined
      }
      update_user_photo_global_settings: {
        Args: { p_hide_photos_from_all_groups: boolean; p_user_id: string }
        Returns: undefined
      }
      upsert_attendance_record: {
        Args: {
          p_beer_count: number
          p_date: string
          p_festival_id: string
          p_user_id: string
        }
        Returns: string
      }
      user_owns_location_session: {
        Args: { session_uuid: string }
        Returns: boolean
      }
      user_storage_objects: {
        Args: { p_user_id: string }
        Returns: {
          bucket_id: string
          name: string
        }[]
      }
      wrapped_data_version: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      wrapped_unlocks_at: { Args: { p_festival_id: string }; Returns: string }
    }
    Enums: {
      achievement_category_enum:
        | "consumption"
        | "attendance"
        | "explorer"
        | "social"
        | "competitive"
        | "special"
        | "drinking"
        | "dedication"
      achievement_rarity_enum: "common" | "rare" | "epic" | "legendary"
      activity_type_enum:
        | "beer_count_update"
        | "tent_checkin"
        | "photo_upload"
        | "group_join"
        | "achievement_unlock"
        | "day_plan"
        | "tent_reservation"
      crowd_level: "empty" | "moderate" | "crowded" | "full"
      drink_type:
        "beer" | "radler" | "alcohol_free" | "wine" | "soft_drink" | "other"
      festival_status_enum: "upcoming" | "active" | "ended"
      festival_type_enum:
        "oktoberfest" | "starkbierfest" | "fruehlingsfest" | "other"
      friendship_status: "pending" | "accepted" | "declined"
      group_invitation_status: "pending" | "accepted" | "declined" | "cancelled"
      group_join_request_status:
        "pending" | "accepted" | "declined" | "cancelled"
      group_message_type: "message" | "alert"
      location_sharing_status_enum: "active" | "paused" | "expired"
      message_visibility: "groups" | "public"
      photo_visibility_enum: "public" | "private"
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
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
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
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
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
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      achievement_category_enum: [
        "consumption",
        "attendance",
        "explorer",
        "social",
        "competitive",
        "special",
        "drinking",
        "dedication",
      ],
      achievement_rarity_enum: ["common", "rare", "epic", "legendary"],
      activity_type_enum: [
        "beer_count_update",
        "tent_checkin",
        "photo_upload",
        "group_join",
        "achievement_unlock",
        "day_plan",
        "tent_reservation",
      ],
      crowd_level: ["empty", "moderate", "crowded", "full"],
      drink_type: [
        "beer",
        "radler",
        "alcohol_free",
        "wine",
        "soft_drink",
        "other",
      ],
      festival_status_enum: ["upcoming", "active", "ended"],
      festival_type_enum: [
        "oktoberfest",
        "starkbierfest",
        "fruehlingsfest",
        "other",
      ],
      friendship_status: ["pending", "accepted", "declined"],
      group_invitation_status: ["pending", "accepted", "declined", "cancelled"],
      group_join_request_status: [
        "pending",
        "accepted",
        "declined",
        "cancelled",
      ],
      group_message_type: ["message", "alert"],
      location_sharing_status_enum: ["active", "paused", "expired"],
      message_visibility: ["groups", "public"],
      photo_visibility_enum: ["public", "private"],
    },
  },
} as const
