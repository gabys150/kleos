/**
 * GÉNÉRÉ AUTOMATIQUEMENT — ne pas éditer à la main.
 * Régénérer via le MCP Supabase (`generate_typescript_types`) après toute
 * migration.
 *
 * ⚠️ INTERDIT : dériver un type de DOMAINE de ces types. La source de vérité du
 * domaine reste Zod (`src/lib/schemas/`) + `z.infer` (`src/lib/types/`). Ces
 * types ne servent QU'À typer le client Supabase À L'INTÉRIEUR de `lib/data/` ;
 * ils ne franchissent jamais cette frontière.
 */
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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      cabinets: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      collaborative_accounts: {
        Row: {
          handle: string
          id: string
          name: string
          network: Database["public"]["Enums"]["collab_network"]
          workspace_id: string
        }
        Insert: {
          handle: string
          id?: string
          name: string
          network: Database["public"]["Enums"]["collab_network"]
          workspace_id: string
        }
        Update: {
          handle?: string
          id?: string
          name?: string
          network?: Database["public"]["Enums"]["collab_network"]
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "collaborative_accounts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_messages: {
        Row: {
          author: Database["public"]["Enums"]["author_kind"]
          body: string
          created_at: string
          id: string
          read_by_client: boolean
          workspace_id: string
        }
        Insert: {
          author: Database["public"]["Enums"]["author_kind"]
          body: string
          created_at: string
          id?: string
          read_by_client: boolean
          workspace_id: string
        }
        Update: {
          author?: Database["public"]["Enums"]["author_kind"]
          body?: string
          created_at?: string
          id?: string
          read_by_client?: boolean
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_messages_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      knowledge_base: {
        Row: {
          assets: Json
          audience: Json
          cabinet_id: string
          compliance: Json
          expertise: Json
          identity: Json
          networks: Json
          positioning: Json
          profession: Database["public"]["Enums"]["profession"]
          retired_compliance: Json
          voice: Json
        }
        Insert: {
          assets: Json
          audience: Json
          cabinet_id: string
          compliance: Json
          expertise: Json
          identity: Json
          networks: Json
          positioning: Json
          profession: Database["public"]["Enums"]["profession"]
          retired_compliance?: Json
          voice: Json
        }
        Update: {
          assets?: Json
          audience?: Json
          cabinet_id?: string
          compliance?: Json
          expertise?: Json
          identity?: Json
          networks?: Json
          positioning?: Json
          profession?: Database["public"]["Enums"]["profession"]
          retired_compliance?: Json
          voice?: Json
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_base_cabinet_id_fkey"
            columns: ["cabinet_id"]
            isOneToOne: true
            referencedRelation: "cabinets"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          active_workspace_id: string | null
          auth_user_id: string | null
          cabinet_id: string
          email: string
          full_name: string
          id: string
          joined_at: string
          role: Database["public"]["Enums"]["team_role"]
        }
        Insert: {
          active_workspace_id?: string | null
          auth_user_id?: string | null
          cabinet_id: string
          email: string
          full_name: string
          id?: string
          joined_at: string
          role: Database["public"]["Enums"]["team_role"]
        }
        Update: {
          active_workspace_id?: string | null
          auth_user_id?: string | null
          cabinet_id?: string
          email?: string
          full_name?: string
          id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["team_role"]
        }
        Relationships: [
          {
            foreignKeyName: "members_active_workspace_id_fkey"
            columns: ["active_workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "members_cabinet_id_fkey"
            columns: ["cabinet_id"]
            isOneToOne: false
            referencedRelation: "cabinets"
            referencedColumns: ["id"]
          },
        ]
      }
      network_connections: {
        Row: {
          account_label: string
          last_synced_at: string | null
          network: Database["public"]["Enums"]["network"]
          status: Database["public"]["Enums"]["connection_status"]
          workspace_id: string
        }
        Insert: {
          account_label?: string
          last_synced_at?: string | null
          network: Database["public"]["Enums"]["network"]
          status: Database["public"]["Enums"]["connection_status"]
          workspace_id: string
        }
        Update: {
          account_label?: string
          last_synced_at?: string | null
          network?: Database["public"]["Enums"]["network"]
          status?: Database["public"]["Enums"]["connection_status"]
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "network_connections_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          member_id: string
          proposal_ready: boolean
          scheduled_reminder: boolean
          team_message: boolean
          weekly_digest: boolean
        }
        Insert: {
          member_id: string
          proposal_ready: boolean
          scheduled_reminder: boolean
          team_message: boolean
          weekly_digest: boolean
        }
        Update: {
          member_id?: string
          proposal_ready?: boolean
          scheduled_reminder?: boolean
          team_message?: boolean
          weekly_digest?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      publication_comments: {
        Row: {
          author: Database["public"]["Enums"]["author_kind"]
          body: string
          created_at: string
          id: string
          publication_id: string
        }
        Insert: {
          author: Database["public"]["Enums"]["author_kind"]
          body: string
          created_at: string
          id?: string
          publication_id: string
        }
        Update: {
          author?: Database["public"]["Enums"]["author_kind"]
          body?: string
          created_at?: string
          id?: string
          publication_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "publication_comments_publication_id_fkey"
            columns: ["publication_id"]
            isOneToOne: false
            referencedRelation: "publications"
            referencedColumns: ["id"]
          },
        ]
      }
      publications: {
        Row: {
          body: string | null
          caption: string | null
          collaborator_ids: string[]
          created_at: string
          format: Database["public"]["Enums"]["publication_format"]
          generation_metadata: Json | null
          id: string
          is_collaborative: boolean
          media_url: string | null
          media_urls: string[] | null
          networks: Database["public"]["Enums"]["network"][]
          scheduled_at: string
          source_idea_ref: string | null
          status: Database["public"]["Enums"]["publication_status"]
          thumbnail_url: string | null
          workspace_id: string
        }
        Insert: {
          body?: string | null
          caption?: string | null
          collaborator_ids?: string[]
          created_at: string
          format: Database["public"]["Enums"]["publication_format"]
          generation_metadata?: Json | null
          id?: string
          is_collaborative?: boolean
          media_url?: string | null
          media_urls?: string[] | null
          networks: Database["public"]["Enums"]["network"][]
          scheduled_at: string
          source_idea_ref?: string | null
          status: Database["public"]["Enums"]["publication_status"]
          thumbnail_url?: string | null
          workspace_id: string
        }
        Update: {
          body?: string | null
          caption?: string | null
          collaborator_ids?: string[]
          created_at?: string
          format?: Database["public"]["Enums"]["publication_format"]
          generation_metadata?: Json | null
          id?: string
          is_collaborative?: boolean
          media_url?: string | null
          media_urls?: string[] | null
          networks?: Database["public"]["Enums"]["network"][]
          scheduled_at?: string
          source_idea_ref?: string | null
          status?: Database["public"]["Enums"]["publication_status"]
          thumbnail_url?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "publications_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          cabinet_id: string
          id: string
          kind: Database["public"]["Enums"]["workspace_kind"]
          name: string
        }
        Insert: {
          cabinet_id: string
          id?: string
          kind: Database["public"]["Enums"]["workspace_kind"]
          name: string
        }
        Update: {
          cabinet_id?: string
          id?: string
          kind?: Database["public"]["Enums"]["workspace_kind"]
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspaces_cabinet_id_fkey"
            columns: ["cabinet_id"]
            isOneToOne: false
            referencedRelation: "cabinets"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      decide_publication: {
        Args: { p_action: string; p_publication_id: string; p_reason?: string }
        Returns: undefined
      }
    }
    Enums: {
      author_kind: "client" | "equipe"
      collab_network: "instagram" | "facebook"
      connection_status: "connecte" | "expire" | "non-connecte"
      network:
        | "linkedin"
        | "instagram"
        | "facebook"
        | "x"
        | "tiktok"
        | "threads"
        | "youtube"
      profession: "cgp" | "avocat" | "autre"
      publication_format: "image" | "carousel" | "video" | "texte"
      publication_status: "a-valider" | "programmee" | "publiee" | "en-revision"
      team_role: "titulaire" | "collaborateur"
      workspace_kind: "perso" | "entreprise" | "autre"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      author_kind: ["client", "equipe"],
      collab_network: ["instagram", "facebook"],
      connection_status: ["connecte", "expire", "non-connecte"],
      network: [
        "linkedin",
        "instagram",
        "facebook",
        "x",
        "tiktok",
        "threads",
        "youtube",
      ],
      profession: ["cgp", "avocat", "autre"],
      publication_format: ["image", "carousel", "video", "texte"],
      publication_status: ["a-valider", "programmee", "publiee", "en-revision"],
      team_role: ["titulaire", "collaborateur"],
      workspace_kind: ["perso", "entreprise", "autre"],
    },
  },
} as const
