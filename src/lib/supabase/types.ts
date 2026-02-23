export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          name: string
          siret: string | null
          afc_number: string | null
          canton: string
          owner_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          siret?: string | null
          afc_number?: string | null
          canton?: string
          owner_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          siret?: string | null
          afc_number?: string | null
          canton?: string
          owner_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      employees: {
        Row: {
          id: string
          company_id: string
          user_id: string | null
          first_name: string
          last_name: string
          email: string
          start_date: string
          end_date: string | null
          total_annual_days: number
          created_at: string
        }
        Insert: {
          id?: string
          company_id: string
          user_id?: string | null
          first_name: string
          last_name: string
          email: string
          start_date: string
          end_date?: string | null
          total_annual_days?: number
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          user_id?: string | null
          first_name?: string
          last_name?: string
          email?: string
          start_date?: string
          end_date?: string | null
          total_annual_days?: number
          created_at?: string
        }
        Relationships: []
      }
      checkins: {
        Row: {
          id: string
          employee_id: string
          date: string
          location: CheckinLocation
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          employee_id: string
          date: string
          location: CheckinLocation
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          employee_id?: string
          date?: string
          location?: CheckinLocation
          notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      company_invites: {
        Row: {
          id: string
          company_id: string
          email: string
          token: string
          expires_at: string
          accepted_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          company_id: string
          email: string
          token?: string
          expires_at?: string
          accepted_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          email?: string
          token?: string
          expires_at?: string
          accepted_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      checkin_location: CheckinLocation
    }
  }
}

export type CheckinLocation =
  | 'teletravail'
  | 'bureau'
  | 'mission_hors_suisse'
  | 'conge'
  | 'maladie'

export type Company = Database['public']['Tables']['companies']['Row']
export type Employee = Database['public']['Tables']['employees']['Row']
export type Checkin = Database['public']['Tables']['checkins']['Row']
