--
-- PostgreSQL database dump
--

\restrict UclOPEot2FSsvXLyYZac022h9NjCnEu6UhqOGVZ2pHsZRveRANzaI9hv50hl9tW

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: activity_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.activity_logs (
    id integer NOT NULL,
    entity_type text NOT NULL,
    entity_id integer NOT NULL,
    action text NOT NULL,
    description text NOT NULL,
    performed_by integer,
    performed_by_name text,
    metadata jsonb,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.activity_logs OWNER TO postgres;

--
-- Name: activity_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.activity_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.activity_logs_id_seq OWNER TO postgres;

--
-- Name: activity_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.activity_logs_id_seq OWNED BY public.activity_logs.id;


--
-- Name: admin_users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_users (
    id integer NOT NULL,
    full_name text NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    role text DEFAULT 'recruiter'::text NOT NULL,
    phone text,
    avatar text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.admin_users OWNER TO postgres;

--
-- Name: admin_users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admin_users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admin_users_id_seq OWNER TO postgres;

--
-- Name: admin_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admin_users_id_seq OWNED BY public.admin_users.id;


--
-- Name: candidate_certifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_certifications (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    certification_title text NOT NULL,
    issuing_organization text NOT NULL,
    issue_date text NOT NULL,
    expiry_date text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_certifications OWNER TO postgres;

--
-- Name: candidate_certifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_certifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_certifications_id_seq OWNER TO postgres;

--
-- Name: candidate_certifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_certifications_id_seq OWNED BY public.candidate_certifications.id;


--
-- Name: candidate_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_documents (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    file_name text NOT NULL,
    file_type text NOT NULL,
    file_size integer,
    file_url text NOT NULL,
    document_type text DEFAULT 'resume'::text NOT NULL,
    uploaded_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_documents OWNER TO postgres;

--
-- Name: candidate_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_documents_id_seq OWNER TO postgres;

--
-- Name: candidate_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_documents_id_seq OWNED BY public.candidate_documents.id;


--
-- Name: candidate_education; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_education (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    degree_level text NOT NULL,
    degree_title text NOT NULL,
    major_subjects text NOT NULL,
    institute text NOT NULL,
    start_year text,
    completion_year text,
    currently_studying boolean DEFAULT false NOT NULL,
    percentage text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    other_degree_level text
);


ALTER TABLE public.candidate_education OWNER TO postgres;

--
-- Name: candidate_education_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_education_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_education_id_seq OWNER TO postgres;

--
-- Name: candidate_education_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_education_id_seq OWNED BY public.candidate_education.id;


--
-- Name: candidate_experience; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_experience (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    job_title text NOT NULL,
    company_name text NOT NULL,
    employment_type text NOT NULL,
    industry text,
    location text,
    start_date text,
    end_date text,
    currently_working boolean DEFAULT false NOT NULL,
    key_responsibilities text,
    achievements text,
    last_drawn_salary text,
    notice_period text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_experience OWNER TO postgres;

--
-- Name: candidate_experience_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_experience_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_experience_id_seq OWNER TO postgres;

--
-- Name: candidate_experience_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_experience_id_seq OWNED BY public.candidate_experience.id;


--
-- Name: candidate_job_preferences; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_job_preferences (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    preferred_industries jsonb DEFAULT '[]'::jsonb NOT NULL,
    preferred_job_types jsonb DEFAULT '[]'::jsonb NOT NULL,
    preferred_work_modes jsonb DEFAULT '[]'::jsonb NOT NULL,
    preferred_locations jsonb DEFAULT '[]'::jsonb NOT NULL,
    expected_salary text,
    willing_to_relocate boolean DEFAULT false NOT NULL,
    available_to_join text,
    preferred_shift_timing text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    current_salary text,
    availability text,
    other_job_type text,
    other_work_mode text,
    other_shift_timing text,
    other_industry text,
    other_location text
);


ALTER TABLE public.candidate_job_preferences OWNER TO postgres;

--
-- Name: candidate_job_preferences_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_job_preferences_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_job_preferences_id_seq OWNER TO postgres;

--
-- Name: candidate_job_preferences_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_job_preferences_id_seq OWNED BY public.candidate_job_preferences.id;


--
-- Name: candidate_privacy_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_privacy_settings (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    profile_visibility text DEFAULT 'public'::text NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_privacy_settings OWNER TO postgres;

--
-- Name: candidate_privacy_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_privacy_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_privacy_settings_id_seq OWNER TO postgres;

--
-- Name: candidate_privacy_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_privacy_settings_id_seq OWNED BY public.candidate_privacy_settings.id;


--
-- Name: candidate_profile_insights; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_profile_insights (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    completion_percentage integer DEFAULT 0 NOT NULL,
    basic_info_complete boolean DEFAULT false NOT NULL,
    education_complete boolean DEFAULT false NOT NULL,
    experience_complete boolean DEFAULT false NOT NULL,
    skills_complete boolean DEFAULT false NOT NULL,
    certifications_complete boolean DEFAULT false NOT NULL,
    projects_complete boolean DEFAULT false NOT NULL,
    preferences_complete boolean DEFAULT false NOT NULL,
    resume_score integer,
    ai_suggestions jsonb DEFAULT '[]'::jsonb NOT NULL,
    skill_gap_analysis jsonb DEFAULT '[]'::jsonb NOT NULL,
    ai_job_match_score integer,
    missing_sections jsonb DEFAULT '[]'::jsonb NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_profile_insights OWNER TO postgres;

--
-- Name: candidate_profile_insights_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_profile_insights_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_profile_insights_id_seq OWNER TO postgres;

--
-- Name: candidate_profile_insights_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_profile_insights_id_seq OWNED BY public.candidate_profile_insights.id;


--
-- Name: candidate_profiles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_profiles (
    id integer NOT NULL,
    full_name text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL,
    cnic text,
    date_of_birth text,
    gender text,
    city text,
    current_address text,
    social_profile text,
    portfolio_website text,
    professional_summary text,
    professional_overview text,
    profile_photo_url text,
    email_verified boolean DEFAULT false NOT NULL,
    phone_verified boolean DEFAULT false NOT NULL,
    profile_status text DEFAULT 'draft'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    password_hash text,
    country text,
    state text,
    area text,
    current_stage text DEFAULT 'applied'::text NOT NULL,
    skill_based text,
    admin_notes text,
    admin_areas_of_strength text,
    admin_areas_of_improvement text
);


ALTER TABLE public.candidate_profiles OWNER TO postgres;

--
-- Name: candidate_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_profiles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_profiles_id_seq OWNER TO postgres;

--
-- Name: candidate_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_profiles_id_seq OWNED BY public.candidate_profiles.id;


--
-- Name: candidate_projects; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_projects (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    project_title text NOT NULL,
    project_type text NOT NULL,
    description text NOT NULL,
    tools_technologies text NOT NULL,
    role_in_project text NOT NULL,
    project_link text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_projects OWNER TO postgres;

--
-- Name: candidate_projects_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_projects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_projects_id_seq OWNER TO postgres;

--
-- Name: candidate_projects_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_projects_id_seq OWNED BY public.candidate_projects.id;


--
-- Name: candidate_security_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_security_settings (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    email_notifications boolean DEFAULT true NOT NULL,
    whatsapp_notifications boolean DEFAULT false NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_security_settings OWNER TO postgres;

--
-- Name: candidate_security_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_security_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_security_settings_id_seq OWNER TO postgres;

--
-- Name: candidate_security_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_security_settings_id_seq OWNED BY public.candidate_security_settings.id;


--
-- Name: candidate_skills; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_skills (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    skill_name text NOT NULL,
    skill_category text NOT NULL,
    proficiency_level text NOT NULL,
    years_of_experience integer,
    is_primary boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    master_skill_id integer
);


ALTER TABLE public.candidate_skills OWNER TO postgres;

--
-- Name: candidate_skills_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_skills_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_skills_id_seq OWNER TO postgres;

--
-- Name: candidate_skills_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_skills_id_seq OWNED BY public.candidate_skills.id;


--
-- Name: candidate_strengths; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_strengths (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    type text NOT NULL,
    title text NOT NULL,
    description text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_strengths OWNER TO postgres;

--
-- Name: candidate_strengths_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_strengths_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_strengths_id_seq OWNER TO postgres;

--
-- Name: candidate_strengths_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_strengths_id_seq OWNED BY public.candidate_strengths.id;


--
-- Name: employer_requirements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employer_requirements (
    id integer NOT NULL,
    employer_id integer,
    company_name text NOT NULL,
    contact_person text,
    contact_email text,
    contact_phone text,
    job_title text NOT NULL,
    department text,
    job_category text,
    job_subcategory text,
    number_of_positions integer DEFAULT 1 NOT NULL,
    job_type text DEFAULT 'Full-time'::text NOT NULL,
    work_mode text DEFAULT 'On-site'::text NOT NULL,
    location text,
    experience_min integer,
    experience_max integer,
    required_education text,
    required_degree text,
    required_skills jsonb DEFAULT '[]'::jsonb NOT NULL,
    skill_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    preferred_certifications jsonb DEFAULT '[]'::jsonb NOT NULL,
    salary_min integer,
    salary_max integer,
    salary_negotiable boolean DEFAULT false NOT NULL,
    joining_date text,
    job_description text,
    responsibilities text,
    additional_requirements text,
    benefits text,
    status text DEFAULT 'submitted'::text NOT NULL,
    priority text DEFAULT 'normal'::text NOT NULL,
    converted_job_id integer,
    admin_notes text,
    submitted_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    terms_and_conditions text,
    proposed_charges numeric,
    charges_type text DEFAULT 'per_hire'::text,
    charges_notes text,
    payment_status text DEFAULT 'unpaid'::text NOT NULL,
    payments jsonb DEFAULT '[]'::jsonb NOT NULL
);


ALTER TABLE public.employer_requirements OWNER TO postgres;

--
-- Name: employer_requirements_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employer_requirements_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employer_requirements_id_seq OWNER TO postgres;

--
-- Name: employer_requirements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employer_requirements_id_seq OWNED BY public.employer_requirements.id;


--
-- Name: employers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employers (
    id integer NOT NULL,
    employer_name text NOT NULL,
    email text NOT NULL,
    phone text,
    designation text,
    company_name text NOT NULL,
    industry text,
    company_size text,
    website text,
    location text,
    about_company text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.employers OWNER TO postgres;

--
-- Name: employers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employers_id_seq OWNER TO postgres;

--
-- Name: employers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employers_id_seq OWNED BY public.employers.id;


--
-- Name: interview_evaluations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.interview_evaluations (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    job_id integer NOT NULL,
    application_id integer,
    interview_date text NOT NULL,
    interview_round integer DEFAULT 1 NOT NULL,
    interview_type text DEFAULT 'physical'::text NOT NULL,
    interviewer_name text NOT NULL,
    general_notes text,
    profile_insights jsonb DEFAULT '{}'::jsonb NOT NULL,
    skills_evaluation jsonb DEFAULT '[]'::jsonb NOT NULL,
    other_evaluation jsonb DEFAULT '[]'::jsonb NOT NULL,
    red_flags jsonb DEFAULT '[]'::jsonb NOT NULL,
    red_flag_other text,
    overall_rating text,
    final_decision text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    candidate_skills_evaluation jsonb DEFAULT '[]'::jsonb NOT NULL
);


ALTER TABLE public.interview_evaluations OWNER TO postgres;

--
-- Name: interview_evaluations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.interview_evaluations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.interview_evaluations_id_seq OWNER TO postgres;

--
-- Name: interview_evaluations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.interview_evaluations_id_seq OWNED BY public.interview_evaluations.id;


--
-- Name: job_applications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_applications (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    job_id integer NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    cover_letter text,
    applied_at timestamp without time zone DEFAULT now() NOT NULL,
    interview_date text,
    recruiter_notes text,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.job_applications OWNER TO postgres;

--
-- Name: job_applications_ext; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_applications_ext (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    job_id integer NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    pipeline_stage text DEFAULT 'applied'::text NOT NULL,
    match_score integer,
    screening_score integer,
    screening_insights jsonb,
    cover_letter text,
    source text DEFAULT 'direct'::text,
    applied_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.job_applications_ext OWNER TO postgres;

--
-- Name: job_applications_ext_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.job_applications_ext_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.job_applications_ext_id_seq OWNER TO postgres;

--
-- Name: job_applications_ext_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.job_applications_ext_id_seq OWNED BY public.job_applications_ext.id;


--
-- Name: job_applications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.job_applications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.job_applications_id_seq OWNER TO postgres;

--
-- Name: job_applications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.job_applications_id_seq OWNED BY public.job_applications.id;


--
-- Name: job_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_categories (
    id integer NOT NULL,
    name text NOT NULL,
    parent_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.job_categories OWNER TO postgres;

--
-- Name: job_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.job_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.job_categories_id_seq OWNER TO postgres;

--
-- Name: job_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.job_categories_id_seq OWNED BY public.job_categories.id;


--
-- Name: job_pipeline; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_pipeline (
    id integer NOT NULL,
    application_id integer NOT NULL,
    job_id integer NOT NULL,
    candidate_id integer NOT NULL,
    stage text DEFAULT 'applied'::text NOT NULL,
    updated_by integer,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.job_pipeline OWNER TO postgres;

--
-- Name: job_pipeline_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.job_pipeline_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.job_pipeline_id_seq OWNER TO postgres;

--
-- Name: job_pipeline_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.job_pipeline_id_seq OWNED BY public.job_pipeline.id;


--
-- Name: job_skills; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_skills (
    id integer NOT NULL,
    job_id integer NOT NULL,
    skill_id integer NOT NULL,
    skill_name text NOT NULL,
    category_name text,
    subcategory_name text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.job_skills OWNER TO postgres;

--
-- Name: job_skills_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.job_skills_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.job_skills_id_seq OWNER TO postgres;

--
-- Name: job_skills_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.job_skills_id_seq OWNED BY public.job_skills.id;


--
-- Name: master_skill_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.master_skill_categories (
    id integer NOT NULL,
    name text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.master_skill_categories OWNER TO postgres;

--
-- Name: master_skill_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.master_skill_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.master_skill_categories_id_seq OWNER TO postgres;

--
-- Name: master_skill_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.master_skill_categories_id_seq OWNED BY public.master_skill_categories.id;


--
-- Name: master_skill_subcategories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.master_skill_subcategories (
    id integer NOT NULL,
    category_id integer NOT NULL,
    name text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.master_skill_subcategories OWNER TO postgres;

--
-- Name: master_skill_subcategories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.master_skill_subcategories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.master_skill_subcategories_id_seq OWNER TO postgres;

--
-- Name: master_skill_subcategories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.master_skill_subcategories_id_seq OWNED BY public.master_skill_subcategories.id;


--
-- Name: master_skills; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.master_skills (
    id integer NOT NULL,
    category_id integer NOT NULL,
    subcategory_id integer NOT NULL,
    name text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.master_skills OWNER TO postgres;

--
-- Name: master_skills_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.master_skills_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.master_skills_id_seq OWNER TO postgres;

--
-- Name: master_skills_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.master_skills_id_seq OWNED BY public.master_skills.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notifications (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    type text DEFAULT 'info'::text NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: published_jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.published_jobs (
    id integer NOT NULL,
    title text NOT NULL,
    company text NOT NULL,
    location text NOT NULL,
    salary_min integer,
    salary_max integer,
    job_type text DEFAULT 'Full-time'::text NOT NULL,
    work_mode text DEFAULT 'On-site'::text NOT NULL,
    industry text,
    experience_level text,
    required_experience_years integer,
    required_education text,
    required_skills jsonb DEFAULT '[]'::jsonb NOT NULL,
    description text NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    posted_by text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    salary_negotiable boolean DEFAULT false NOT NULL,
    job_category text,
    job_subcategory text,
    number_of_positions integer DEFAULT 1 NOT NULL,
    experience_min integer,
    experience_max integer,
    required_degree text,
    optional_certifications jsonb DEFAULT '[]'::jsonb,
    required_certifications jsonb DEFAULT '[]'::jsonb,
    required_subjects jsonb DEFAULT '[]'::jsonb,
    job_overview text,
    responsibilities text,
    requirements text,
    benefits text,
    notes text,
    application_deadline timestamp without time zone,
    assigned_recruiter_id integer,
    created_by_id integer,
    last_updated_by_id integer,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    visibility text DEFAULT 'public'::text NOT NULL,
    auto_close_on_deadline boolean DEFAULT false NOT NULL,
    employer_id integer,
    department text,
    joining_date timestamp without time zone
);


ALTER TABLE public.published_jobs OWNER TO postgres;

--
-- Name: published_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.published_jobs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.published_jobs_id_seq OWNER TO postgres;

--
-- Name: published_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.published_jobs_id_seq OWNED BY public.published_jobs.id;


--
-- Name: saved_jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.saved_jobs (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    job_id integer NOT NULL,
    saved_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.saved_jobs OWNER TO postgres;

--
-- Name: saved_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.saved_jobs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.saved_jobs_id_seq OWNER TO postgres;

--
-- Name: saved_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.saved_jobs_id_seq OWNED BY public.saved_jobs.id;


--
-- Name: support_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.support_messages (
    id integer NOT NULL,
    candidate_id integer,
    sender_name text NOT NULL,
    sender_email text NOT NULL,
    subject text NOT NULL,
    message text NOT NULL,
    is_read boolean DEFAULT false,
    replied_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.support_messages OWNER TO postgres;

--
-- Name: support_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.support_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.support_messages_id_seq OWNER TO postgres;

--
-- Name: support_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.support_messages_id_seq OWNED BY public.support_messages.id;


--
-- Name: activity_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs ALTER COLUMN id SET DEFAULT nextval('public.activity_logs_id_seq'::regclass);


--
-- Name: admin_users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users ALTER COLUMN id SET DEFAULT nextval('public.admin_users_id_seq'::regclass);


--
-- Name: candidate_certifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_certifications ALTER COLUMN id SET DEFAULT nextval('public.candidate_certifications_id_seq'::regclass);


--
-- Name: candidate_documents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_documents ALTER COLUMN id SET DEFAULT nextval('public.candidate_documents_id_seq'::regclass);


--
-- Name: candidate_education id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_education ALTER COLUMN id SET DEFAULT nextval('public.candidate_education_id_seq'::regclass);


--
-- Name: candidate_experience id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_experience ALTER COLUMN id SET DEFAULT nextval('public.candidate_experience_id_seq'::regclass);


--
-- Name: candidate_job_preferences id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_job_preferences ALTER COLUMN id SET DEFAULT nextval('public.candidate_job_preferences_id_seq'::regclass);


--
-- Name: candidate_privacy_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_privacy_settings ALTER COLUMN id SET DEFAULT nextval('public.candidate_privacy_settings_id_seq'::regclass);


--
-- Name: candidate_profile_insights id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_profile_insights ALTER COLUMN id SET DEFAULT nextval('public.candidate_profile_insights_id_seq'::regclass);


--
-- Name: candidate_profiles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_profiles ALTER COLUMN id SET DEFAULT nextval('public.candidate_profiles_id_seq'::regclass);


--
-- Name: candidate_projects id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_projects ALTER COLUMN id SET DEFAULT nextval('public.candidate_projects_id_seq'::regclass);


--
-- Name: candidate_security_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_security_settings ALTER COLUMN id SET DEFAULT nextval('public.candidate_security_settings_id_seq'::regclass);


--
-- Name: candidate_skills id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_skills ALTER COLUMN id SET DEFAULT nextval('public.candidate_skills_id_seq'::regclass);


--
-- Name: candidate_strengths id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_strengths ALTER COLUMN id SET DEFAULT nextval('public.candidate_strengths_id_seq'::regclass);


--
-- Name: employer_requirements id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employer_requirements ALTER COLUMN id SET DEFAULT nextval('public.employer_requirements_id_seq'::regclass);


--
-- Name: employers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employers ALTER COLUMN id SET DEFAULT nextval('public.employers_id_seq'::regclass);


--
-- Name: interview_evaluations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_evaluations ALTER COLUMN id SET DEFAULT nextval('public.interview_evaluations_id_seq'::regclass);


--
-- Name: job_applications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_applications ALTER COLUMN id SET DEFAULT nextval('public.job_applications_id_seq'::regclass);


--
-- Name: job_applications_ext id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_applications_ext ALTER COLUMN id SET DEFAULT nextval('public.job_applications_ext_id_seq'::regclass);


--
-- Name: job_categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_categories ALTER COLUMN id SET DEFAULT nextval('public.job_categories_id_seq'::regclass);


--
-- Name: job_pipeline id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_pipeline ALTER COLUMN id SET DEFAULT nextval('public.job_pipeline_id_seq'::regclass);


--
-- Name: job_skills id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_skills ALTER COLUMN id SET DEFAULT nextval('public.job_skills_id_seq'::regclass);


--
-- Name: master_skill_categories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skill_categories ALTER COLUMN id SET DEFAULT nextval('public.master_skill_categories_id_seq'::regclass);


--
-- Name: master_skill_subcategories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skill_subcategories ALTER COLUMN id SET DEFAULT nextval('public.master_skill_subcategories_id_seq'::regclass);


--
-- Name: master_skills id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skills ALTER COLUMN id SET DEFAULT nextval('public.master_skills_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: published_jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.published_jobs ALTER COLUMN id SET DEFAULT nextval('public.published_jobs_id_seq'::regclass);


--
-- Name: saved_jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_jobs ALTER COLUMN id SET DEFAULT nextval('public.saved_jobs_id_seq'::regclass);


--
-- Name: support_messages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_messages ALTER COLUMN id SET DEFAULT nextval('public.support_messages_id_seq'::regclass);


--
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.activity_logs (id, entity_type, entity_id, action, description, performed_by, performed_by_name, metadata, created_at) FROM stdin;
1	job	16	created	Job "Test QA Engineer" created	1	Admin User	\N	2026-03-20 20:29:05.701813
2	job	17	created	Job "Senior React Developer" created	1	Admin User	\N	2026-03-20 20:59:36.13245
3	job	18	created	Job "Test Rich Text Job" created	1	Admin User	\N	2026-03-20 21:40:22.723585
4	candidate	38	profile_status_updated	Profile status changed to reviewed	\N	\N	\N	2026-03-22 20:18:19.879303
5	candidate	38	skill_based_updated	Skill classification changed to white_collar	\N	\N	\N	2026-03-22 20:18:45.130066
6	evaluation	1	created	Interview evaluation created for candidate 40 - Round 1	\N	Test Interviewer	\N	2026-03-22 21:12:37.82023
7	evaluation	2	created	Interview evaluation created for candidate 4 - Round 1	\N	Abdu	\N	2026-03-22 21:17:30.656951
8	evaluation	3	created	Interview evaluation created for candidate 40 - Round 2	\N	John Smith	\N	2026-03-26 09:18:32.689256
9	requirement	1	created	Job requirement "Payment Test Role" created for TestPayCo	\N	\N	\N	2026-03-26 10:21:55.135756
\.


--
-- Data for Name: admin_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_users (id, full_name, email, password_hash, role, phone, avatar, is_active, created_at, updated_at) FROM stdin;
1	Admin User	admin@gethired360.com	$2b$10$GQtkJVu7Q.57FYXV2n01z.L/Il2H1zb7TscWTILDpE4jl8p7OCIJm	admin	\N	\N	t	2026-03-20 20:18:34.571426	2026-03-20 20:18:34.571426
2	Zain Ahmed	zain@gethired360.com	$2b$10$GQtkJVu7Q.57FYXV2n01z.L/Il2H1zb7TscWTILDpE4jl8p7OCIJm	recruiter	\N	\N	t	2026-03-20 20:18:34.571426	2026-03-20 20:18:34.571426
3	Hira Khan	hira@gethired360.com	$2b$10$GQtkJVu7Q.57FYXV2n01z.L/Il2H1zb7TscWTILDpE4jl8p7OCIJm	recruiter	\N	\N	t	2026-03-20 20:18:34.571426	2026-03-20 20:18:34.571426
\.


--
-- Data for Name: candidate_certifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_certifications (id, candidate_id, certification_title, issuing_organization, issue_date, expiry_date, created_at) FROM stdin;
1	1	AWS Solutions Architect Associate	Amazon Web Services	2022-06	2025-06	2026-03-19 06:11:20.70086
2	1	Google Professional Cloud Developer	Google Cloud	2021-09	\N	2026-03-19 06:11:20.70086
3	3	Google UX Design Professional Certificate	Google / Coursera	2021-06		2026-03-19 10:43:11.230979
4	3	Certified Usability Analyst (CUA)	Human Factors International	2022-01	2025-01	2026-03-19 10:43:11.230979
5	3	Interaction Design Foundation Membership	IDF	2020-03	2026-03	2026-03-19 10:43:11.230979
6	4	AWS Solutions Architect Associate	Amazon Web Services	2022-03	2025-03	2026-03-19 10:44:15.387653
7	4	Meta Frontend Developer Professional Certificate	Meta / Coursera	2021-09		2026-03-19 10:44:15.387653
8	4	MongoDB Certified Developer	MongoDB University	2020-06	2023-06	2026-03-19 10:44:15.387653
9	5	Certified Business Analysis Professional (CBAP)	IIBA	2023-01	2026-01	2026-03-19 10:45:23.284121
10	5	Microsoft Power BI Data Analyst Associate	Microsoft	2022-06	2025-06	2026-03-19 10:45:23.284121
11	5	Google Data Analytics Professional Certificate	Google / Coursera	2021-09		2026-03-19 10:45:23.284121
12	5	Agile Certified Practitioner (PMI-ACP)	PMI	2023-08	2026-08	2026-03-19 10:45:23.284121
\.


--
-- Data for Name: candidate_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_documents (id, candidate_id, file_name, file_type, file_size, file_url, document_type, uploaded_at) FROM stdin;
\.


--
-- Data for Name: candidate_education; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_education (id, candidate_id, degree_level, degree_title, major_subjects, institute, start_year, completion_year, currently_studying, percentage, created_at, other_degree_level) FROM stdin;
1	1	Bachelor	BS Computer Science	Software Engineering, Algorithms, Database Systems	FAST National University	2013	2017	f	3.7 GPA	2026-03-19 06:10:56.644957	\N
2	1	Intermediate	FSc Pre-Engineering	Mathematics, Physics, Computer Science	Superior College Karachi	2011	2013	f	85%	2026-03-19 06:10:56.644957	\N
3	1	Bachelor	BS Computer Science	Software Engineering	FAST University	2019	2023	f	85%	2026-03-19 06:37:55.701376	\N
4	3	Bachelor	BFA in Visual Communication Design	Graphic Design, Typography, UX Design	National College of Arts, Lahore	2014	2018	f	3.7 CGPA	2026-03-19 10:42:59.17949	\N
5	3	Master	MS in Human-Computer Interaction	UX Research, Interaction Design, Cognitive Psychology	LUMS, Lahore	2019	2021	f	3.85 CGPA	2026-03-19 10:42:59.17949	\N
6	4	Bachelor	BS in Computer Science	Software Engineering, Data Structures, Algorithms, Database Systems	FAST-NUCES, Lahore	2012	2016	f	3.5 CGPA	2026-03-19 10:44:03.919145	\N
7	4	Certification	AWS Solutions Architect Associate	Cloud Architecture, AWS Services	Amazon Web Services	2022	2022	f	Passed	2026-03-19 10:44:03.919145	\N
8	5	Bachelor	BBA in Finance	Financial Management, Business Analytics, Accounting	IBA Karachi	2015	2019	f	3.6 CGPA	2026-03-19 10:45:11.545985	\N
9	5	Master	MBA in Business Analytics	Data Analytics, Strategic Management, Digital Transformation	IBA Karachi	2021	2023	f	3.75 CGPA	2026-03-19 10:45:11.545985	\N
10	1	Other	Test	Test	Test	\N	\N	f	\N	2026-03-19 19:01:35.231536	Custom Qual
\.


--
-- Data for Name: candidate_experience; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_experience (id, candidate_id, job_title, company_name, employment_type, industry, location, start_date, end_date, currently_working, key_responsibilities, achievements, last_drawn_salary, notice_period, created_at) FROM stdin;
1	1	Senior Full-Stack Engineer	TechVentures Pvt Ltd	Full-time	Information Technology	Karachi, Pakistan	2021-01	\N	t	Lead development of microservices architecture. Mentor junior developers. Conduct code reviews and technical interviews.	Reduced system latency by 40%. Delivered 3 major product launches on time.	150,000 PKR	1 month	2026-03-19 06:11:00.552073
2	1	Software Developer	Digital Solutions Inc	Full-time	Software Development	Karachi, Pakistan	2017-06	2020-12	f	Developed React-based frontend applications. Built RESTful APIs using Node.js and Express.	Increased team productivity by 25% through automation tools.	90,000 PKR	2 weeks	2026-03-19 06:11:00.552073
3	3	Junior UI Designer	Netsol Technologies	Full-time	Information Technology	Lahore	2018-07	2020-03	f	Designed UI screens for automotive leasing software. Created wireframes and prototypes in Sketch. Conducted usability testing with 50+ users.	Redesigned dashboard reducing user task completion time by 35%. Won Best Design Award at company hackathon.	80000	1 month	2026-03-19 10:43:03.447372
4	3	Senior UX Designer	Careem	Full-time	Technology / Ride-hailing	Islamabad	2020-04		t	Lead UX designer for Careem Pay fintech product. Manage design system used by 8 product teams. Conduct user research and A/B testing for features used by 2M+ users. Mentor 3 junior designers.	Increased Careem Pay adoption by 42% through redesigned onboarding. Built design system with 200+ components. Led accessibility audit achieving WCAG AA compliance.	220000	1 month	2026-03-19 10:43:03.447372
5	4	Junior Software Engineer	Arbisoft	Full-time	Information Technology	Lahore	2016-08	2018-12	f	Developed RESTful APIs using Django and Node.js. Built responsive frontends with React. Wrote unit and integration tests. Participated in code reviews and agile sprints.	Built real-time notification system serving 10K+ concurrent users. Reduced API response time by 60% through query optimization.	90000	1 month	2026-03-19 10:44:07.853606
6	4	Software Engineer	Systems Limited	Full-time	Information Technology	Lahore	2019-01	2021-06	f	Led development of enterprise resource planning modules. Designed PostgreSQL database schemas. Implemented CI/CD pipelines using GitHub Actions. Mentored 2 junior developers.	Delivered ERP module 2 weeks ahead of schedule. Architected microservices migration reducing deployment time by 75%.	160000	1 month	2026-03-19 10:44:07.853606
7	4	Senior Full-Stack Developer	10Pearls	Full-time	Information Technology	Lahore	2021-07		t	Lead engineer on US-based SaaS product with 50K+ DAU. Architect frontend (React/TypeScript) and backend (Node.js/Express). Manage team of 5 developers. Design system architecture and conduct technical interviews.	Scaled platform from 5K to 50K daily users. Reduced infrastructure costs by 40% through AWS optimization. Promoted to tech lead within 18 months.	320000	2 months	2026-03-19 10:44:07.853606
8	5	Management Trainee - Operations	United Bank Limited	Full-time	Banking & Finance	Karachi	2019-07	2020-12	f	Rotated across retail banking, operations, and digital banking departments. Analyzed branch performance data. Prepared reports for regional management. Assisted in process documentation.	Identified process bottleneck saving 3 hours daily per branch. Selected as top performer among 30 trainees.	65000	1 month	2026-03-19 10:45:15.543862
9	5	Business Analyst	Habib Bank Limited	Full-time	Banking & Finance	Karachi	2021-01	2023-06	f	Gathered requirements for digital banking transformation project. Created functional specifications and user stories. Analyzed transaction data using SQL and Python. Facilitated UAT sessions with stakeholders.	Led requirements for mobile app revamp serving 5M+ users. Automated 12 manual reports saving PKR 8M annually. Received HBL Star Performer award 2022.	140000	1 month	2026-03-19 10:45:15.543862
10	5	Senior Business Analyst	Jazz (VEON)	Full-time	Telecommunications	Karachi	2023-07		t	Lead business analysis for JazzCash digital payments platform. Define product requirements and acceptance criteria. Build dashboards in Power BI for executive reporting. Manage relationships with 5+ stakeholder groups. Conduct market research and competitive analysis.	Launched JazzCash savings product reaching 500K users in 6 months. Built executive dashboard reducing reporting time from 2 days to 2 hours. Promoted to senior role within 12 months.	200000	1 month	2026-03-19 10:45:15.543862
\.


--
-- Data for Name: candidate_job_preferences; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_job_preferences (id, candidate_id, preferred_industries, preferred_job_types, preferred_work_modes, preferred_locations, expected_salary, willing_to_relocate, available_to_join, preferred_shift_timing, created_at, current_salary, availability, other_job_type, other_work_mode, other_shift_timing, other_industry, other_location) FROM stdin;
2	3	["Fintech", "E-commerce", "SaaS", "Healthcare"]	["Full-time"]	["Hybrid", "Remote"]	["Islamabad", "Lahore", "Dubai"]	280000	t	1 month	Morning (9 AM - 6 PM)	2026-03-19 10:43:22.976406	220000	Employed - Open to offers	\N	\N	\N	\N	\N
3	4	["SaaS", "Fintech", "E-commerce", "AI/ML"]	["Full-time", "Contract"]	["Remote", "Hybrid"]	["Lahore", "Islamabad", "Remote (Global)"]	400000	t	2 months	Flexible	2026-03-19 10:44:27.527948	320000	Employed - Open to offers	\N	\N	\N	\N	\N
4	5	["Banking & Finance", "Fintech", "Telecommunications", "E-commerce"]	["Full-time"]	["Hybrid", "On-site"]	["Karachi", "Dubai", "Islamabad"]	250000	t	1 month	Morning (9 AM - 6 PM)	2026-03-19 10:45:35.422654	200000	Employed - Open to offers	\N	\N	\N	\N	\N
1	1	["Information Technology", "FinTech", "E-Commerce", "Healthcare / Hospital"]	["Full-time", "Remote", "Other"]	["Remote", "Hybrid", "Other"]	["Karachi", "Lahore", "International", "Multan"]	200,000 PKR / month	t	2024-04-01	Other	2026-03-19 06:11:48.889682	\N	\N	Freelance Projects	Semi-Remote	Split Shift		
\.


--
-- Data for Name: candidate_privacy_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_privacy_settings (id, candidate_id, profile_visibility, updated_at) FROM stdin;
1	1	public	2026-03-19 06:11:52.92934
2	3	public	2026-03-19 10:43:26.849192
3	4	public	2026-03-19 10:44:31.563796
4	5	public	2026-03-19 10:45:39.249077
\.


--
-- Data for Name: candidate_profile_insights; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_profile_insights (id, candidate_id, completion_percentage, basic_info_complete, education_complete, experience_complete, skills_complete, certifications_complete, projects_complete, preferences_complete, resume_score, ai_suggestions, skill_gap_analysis, ai_job_match_score, missing_sections, updated_at) FROM stdin;
8	38	14	t	f	f	f	f	f	f	14	["Add a professional overview to increase visibility", "Add more skills to improve job matching accuracy", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	12	["Education", "Experience", "Skills", "Certifications", "Projects", "Job Preferences"]	2026-03-22 21:14:40.384
7	37	14	t	f	f	f	f	f	f	14	["Add a professional overview to increase visibility", "Add more skills to improve job matching accuracy", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	12	["Education", "Experience", "Skills", "Certifications", "Projects", "Job Preferences"]	2026-03-20 22:19:52.251
1	1	100	t	t	t	t	t	t	t	100	["Add a professional profile photo to stand out"]	["Communication skills are highly valued by recruiters", "Project management skills improve career growth opportunities"]	85	[]	2026-03-26 11:12:42.455
3	3	100	t	t	t	t	t	t	t	100	["Add a professional profile photo to stand out"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	85	[]	2026-03-19 10:45:50.377
2	2	14	t	f	f	f	f	f	f	14	["Add a professional overview to increase visibility", "Add more skills to improve job matching accuracy", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	12	["Education", "Experience", "Skills", "Certifications", "Projects", "Job Preferences"]	2026-03-19 07:51:45.131
5	5	100	t	t	t	t	t	t	t	100	["Add a professional profile photo to stand out"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	85	[]	2026-03-19 10:45:55.37
4	4	100	t	t	t	t	t	t	t	100	["Add a professional profile photo to stand out"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	85	[]	2026-03-19 17:57:31.066
6	36	0	f	f	f	f	f	f	f	0	["Add a professional overview to increase visibility", "Add more skills to improve job matching accuracy", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	0	["Basic Info", "Education", "Experience", "Skills", "Certifications", "Projects", "Job Preferences"]	2026-03-20 21:59:31.366
\.


--
-- Data for Name: candidate_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_profiles (id, full_name, email, phone, cnic, date_of_birth, gender, city, current_address, social_profile, portfolio_website, professional_summary, professional_overview, profile_photo_url, email_verified, phone_verified, profile_status, created_at, updated_at, password_hash, country, state, area, current_stage, skill_based, admin_notes, admin_areas_of_strength, admin_areas_of_improvement) FROM stdin;
1	Ahmed Hassan	ahmed.hassan@example.com	+92-300-1234567	42101-1234567-8	1995-03-15	Male	Karachi	House 45, Block 5, Gulshan-e-Iqbal, Karachi	https://linkedin.com/in/ahmedhassan	https://ahmedhassan.dev	Full-stack software engineer with 5+ years of experience building scalable web applications. Passionate about clean code and modern development practices.	Experienced Full-Stack Developer specializing in React and Node.js with a proven track record of delivering high-quality software solutions. I bring expertise in cloud architecture, API design, and team leadership to every project. Currently seeking senior engineering roles in product-driven companies.	\N	t	t	active	2026-03-19 06:10:40.076517	2026-03-26 08:38:27.559	$2b$10$hEzusCbYT3bXXlpkXoBcLugjjbJKGSwjuYfm/LpL.wovjn21teAf.	\N	\N	\N	new	\N	Test note	Strong coder	Needs work on communication
40	Test Candidate	test.candidate+autotest@gethired360.com	+10000000000	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	New	2026-03-22 21:11:56.025922	2026-03-26 08:40:00.579	\N	\N	\N	\N	Applied	\N	Excellent candidate with strong technical background		
2	Sara Khan	sara.khan@example.com	+92-321-9876543	35202-9876543-2	1998-07-22	Female	Lahore	Flat 12, DHA Phase 5, Lahore	\N	\N	UI/UX Designer and Frontend Developer with 3 years of experience creating intuitive digital experiences. Proficient in Figma, React, and design systems.	\N	\N	t	f	active	2026-03-19 06:12:00.681556	2026-03-19 06:12:00.681556	$2b$10$hEzusCbYT3bXXlpkXoBcLugjjbJKGSwjuYfm/LpL.wovjn21teAf.	\N	\N	\N	new	\N	\N	\N	\N
3	Fatima Ali	fatima.ali@example.com	03211234567	42201-1234567-8	1996-08-15	Female	Islamabad	House 45, Street 12, F-7/2, Islamabad	https://linkedin.com/in/fatima-ali-ux	https://fatima-designs.com	Creative UI/UX Designer with 4+ years of experience crafting user-centered digital products for fintech and e-commerce platforms.	I am a passionate UX designer who believes great design solves real problems. I have designed products used by over 2 million users across Pakistan and the Middle East. My approach combines data-driven insights with creative storytelling to build intuitive, accessible interfaces. I thrive in collaborative environments and love mentoring junior designers.	\N	t	t	active	2026-03-19 10:42:15.824555	2026-03-19 10:42:15.824555	$2b$10$MbgcmR8PZ59TX.a714b/LePR1YkQ31JGzPLMCQD5gqpoxo.GiHlAK	\N	\N	\N	new	\N	\N	\N	\N
4	Usman Tariq	usman.tariq@example.com	03451234567	35202-9876543-1	1994-03-22	Male	Lahore	Apartment 8B, Gulberg III, Lahore	https://linkedin.com/in/usman-tariq-dev	https://github.com/usmantariq	Full-Stack Developer with 5+ years building scalable web applications. Expert in React, Node.js, TypeScript, and cloud architecture. Led engineering teams of up to 6 developers.	I am a software engineer passionate about building products that scale. Over the past 5 years, I have worked on SaaS platforms handling 50K+ daily active users. I love clean architecture, test-driven development, and mentoring engineers. When I am not coding, I contribute to open-source projects and write technical blogs.	\N	t	t	active	2026-03-19 10:42:20.000054	2026-03-19 10:42:20.000054	$2b$10$MbgcmR8PZ59TX.a714b/LePR1YkQ31JGzPLMCQD5gqpoxo.GiHlAK	\N	\N	\N	new	\N	\N	\N	\N
36	Test Registration User	testreguser_1774043921628@example.com	+92 3001234567	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	draft	2026-03-20 21:59:29.682668	2026-03-20 21:59:29.682668	$2b$10$St705MpbGFyb6Q9yt35Kwue1VbwJf7O3HtSCwDtOMqz.2ORxOYkFW	\N	\N	\N	new	\N	\N	\N	\N
37	Error Test User	errortest_1774045170009@example.com	+92 1112223330	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	draft	2026-03-20 22:19:37.165877	2026-03-20 22:19:37.165877	$2b$10$pgk.Hi1PIlp0KcHkF1tTF.bdryq91hRdP8Q7HmW8bWhq4a2D16Obi	\N	\N	\N	new	\N	\N	\N	\N
5	Ayesha Malik	ayesha.malik@example.com	03001234567	61101-5432167-9	1997-11-10	Female	Karachi	Flat 302, Block A, Clifton, Karachi	https://linkedin.com/in/ayesha-malik-analytics		Data-driven Business Analyst with 3+ years in banking and fintech. Skilled in SQL, Python, Power BI, and process optimization. Passionate about turning data into actionable business insights.	I bridge the gap between business needs and technology solutions. With experience at two of Pakistan's top banks, I specialize in requirements gathering, data analysis, and process improvement. I have led digital transformation projects that saved over PKR 15 million annually. I believe in using data to tell compelling stories that drive better decisions.	\N	t	t	active	2026-03-19 10:42:24.071598	2026-03-20 22:37:44.893	$2b$10$MbgcmR8PZ59TX.a714b/LePR1YkQ31JGzPLMCQD5gqpoxo.GiHlAK	\N	\N	\N	reviewed	\N	\N	\N	\N
38	Abdul Qayyum	qayyum.mughal10@gmail.com	+92 3334199233	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	reviewed	2026-03-21 14:23:14.00729	2026-03-22 20:18:45.111	$2b$10$Us4a4fx9QnGYUGkJokkK6.WfRUaqjY7cSTZvy3XRCdYcW7N/Y7LfW	\N	\N	\N	shortlisted	white_collar	\N	\N	\N
\.


--
-- Data for Name: candidate_projects; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_projects (id, candidate_id, project_title, project_type, description, tools_technologies, role_in_project, project_link, created_at) FROM stdin;
1	1	TalentBridge Recruitment Platform	Professional	A full-featured recruitment platform with AI-powered candidate matching, automated screening, and analytics dashboard.	React, Node.js, PostgreSQL, AWS, Docker	Lead Developer	https://github.com/ahmedhassan/talentbridge	2026-03-19 06:11:24.771058
2	1	E-Commerce Analytics Dashboard	Professional	Real-time analytics dashboard for an e-commerce platform tracking sales, inventory, and customer behavior.	React, Chart.js, Python, FastAPI, Redis	Full-Stack Developer	https://github.com/ahmedhassan/analytics-dashboard	2026-03-19 06:11:24.771058
3	1	Personal Portfolio Website	Personal	Modern portfolio website with dark mode, smooth animations, and project showcase.	Next.js, Tailwind CSS, Framer Motion	Solo Developer	https://ahmedhassan.dev	2026-03-19 06:11:24.771058
4	3	Careem Pay Redesign	Professional	Complete redesign of Careem Pay digital wallet including onboarding, payments, and transaction history. Served 2M+ users across Pakistan and UAE.	Figma, Maze, Hotjar, Lottie	Lead UX Designer	https://fatima-designs.com/careem-pay	2026-03-19 10:43:15.030897
5	3	PakHealth - Telemedicine App	Freelance	Designed a telemedicine app connecting patients with doctors for virtual consultations. Featured on Behance with 15K+ views.	Figma, Principle, After Effects	Solo Designer	https://behance.net/fatima-ali/pakhealth	2026-03-19 10:43:15.030897
6	4	CloudSync - SaaS File Management Platform	Professional	Enterprise file management SaaS with real-time collaboration, version control, and role-based access. Handles 500K+ files daily for 200+ business clients.	React, Node.js, TypeScript, PostgreSQL, AWS S3, Redis, WebSockets	Lead Engineer		2026-03-19 10:44:19.119143
7	4	OpenCart PK - Open Source E-commerce	Open Source	Contributed to open-source e-commerce platform adapted for Pakistani market with JazzCash and EasyPaisa payment integration. 500+ GitHub stars.	Node.js, React, Stripe, JazzCash API	Core Contributor	https://github.com/usmantariq/opencart-pk	2026-03-19 10:44:19.119143
8	4	DevBlog - Technical Blog Platform	Personal	Built a markdown-based technical blogging platform with code highlighting, SEO optimization, and analytics. Used by 50+ developers.	Next.js, MDX, Tailwind CSS, Vercel	Solo Developer	https://devblog.usmantariq.com	2026-03-19 10:44:19.119143
9	5	HBL Mobile App Revamp	Professional	Led business analysis for complete redesign of HBL mobile banking app. Gathered requirements from 15+ stakeholders, wrote 200+ user stories, and facilitated UAT with 500 test users. App serves 5M+ customers.	Jira, Confluence, SQL, Figma, Miro	Lead Business Analyst		2026-03-19 10:45:27.155363
10	5	JazzCash Savings Product Launch	Professional	Defined product requirements and business rules for JazzCash digital savings account. Conducted market research, competitive analysis, and regulatory compliance review. Product acquired 500K users in first 6 months.	Power BI, SQL, Python, Excel	Senior Business Analyst		2026-03-19 10:45:27.155363
11	5	Pakistan Startup Ecosystem Analysis	Academic	MBA thesis analyzing Pakistan's startup ecosystem using data from 200+ startups. Published findings used by i2i Ventures and Invest2Innovate.	Python, Tableau, Survey Tools	Researcher	https://iba.edu.pk/research/ayesha-startup-analysis	2026-03-19 10:45:27.155363
\.


--
-- Data for Name: candidate_security_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_security_settings (id, candidate_id, email_notifications, whatsapp_notifications, updated_at) FROM stdin;
1	1	t	f	2026-03-19 06:11:56.797204
\.


--
-- Data for Name: candidate_skills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_skills (id, candidate_id, skill_name, skill_category, proficiency_level, years_of_experience, is_primary, created_at, master_skill_id) FROM stdin;
1	1	React.js	Technical	Expert	5	t	2026-03-19 06:11:16.722579	\N
2	1	Node.js	Technical	Expert	5	t	2026-03-19 06:11:16.722579	\N
3	1	TypeScript	Technical	Advanced	4	t	2026-03-19 06:11:16.722579	\N
4	1	PostgreSQL	Technical	Advanced	4	f	2026-03-19 06:11:16.722579	\N
5	1	AWS	Technical	Intermediate	3	f	2026-03-19 06:11:16.722579	\N
6	1	Docker	Technical	Intermediate	3	f	2026-03-19 06:11:16.722579	\N
7	1	Team Leadership	Soft Skill	Advanced	3	f	2026-03-19 06:11:16.722579	\N
8	1	Problem Solving	Soft Skill	Expert	5	f	2026-03-19 06:11:16.722579	\N
9	3	Figma	Design	Expert	5	t	2026-03-19 10:43:07.317094	\N
10	3	User Research	UX	Expert	4	t	2026-03-19 10:43:07.317094	\N
11	3	Design Systems	Design	Expert	3	t	2026-03-19 10:43:07.317094	\N
12	3	Prototyping	UX	Advanced	4	f	2026-03-19 10:43:07.317094	\N
13	3	Adobe Creative Suite	Design	Advanced	6	f	2026-03-19 10:43:07.317094	\N
14	3	HTML/CSS	Development	Intermediate	3	f	2026-03-19 10:43:07.317094	\N
15	3	Usability Testing	UX	Expert	4	f	2026-03-19 10:43:07.317094	\N
16	4	React	Frontend	Expert	5	t	2026-03-19 10:44:11.679823	\N
17	4	Node.js	Backend	Expert	6	t	2026-03-19 10:44:11.679823	\N
18	4	TypeScript	Language	Expert	4	t	2026-03-19 10:44:11.679823	\N
19	4	PostgreSQL	Database	Advanced	5	t	2026-03-19 10:44:11.679823	\N
20	4	AWS	Cloud	Advanced	3	f	2026-03-19 10:44:11.679823	\N
21	4	Docker	DevOps	Advanced	3	f	2026-03-19 10:44:11.679823	\N
22	4	Python	Language	Intermediate	4	f	2026-03-19 10:44:11.679823	\N
23	4	GraphQL	API	Advanced	2	f	2026-03-19 10:44:11.679823	\N
24	4	MongoDB	Database	Intermediate	3	f	2026-03-19 10:44:11.679823	\N
25	4	Git	Tools	Expert	6	f	2026-03-19 10:44:11.679823	\N
26	5	SQL	Data	Expert	4	t	2026-03-19 10:45:19.363528	\N
27	5	Power BI	Analytics	Expert	3	t	2026-03-19 10:45:19.363528	\N
28	5	Python (Pandas)	Data	Advanced	2	t	2026-03-19 10:45:19.363528	\N
29	5	Requirements Gathering	Business Analysis	Expert	4	t	2026-03-19 10:45:19.363528	\N
30	5	Jira & Confluence	Tools	Expert	3	f	2026-03-19 10:45:19.363528	\N
31	5	Excel (Advanced)	Analytics	Expert	5	f	2026-03-19 10:45:19.363528	\N
32	5	Process Mapping (Visio)	Business Analysis	Advanced	3	f	2026-03-19 10:45:19.363528	\N
33	5	Stakeholder Management	Soft Skills	Advanced	4	f	2026-03-19 10:45:19.363528	\N
34	1	HTML	Frontend Development	Beginner	1	f	2026-03-19 18:24:47.745601	\N
35	1	CSS	Frontend Development	Intermediate	1	f	2026-03-19 18:24:47.814063	\N
36	1	JavaScript	Frontend Development	Intermediate	1	f	2026-03-19 18:24:47.83032	\N
37	1	SEO	Marketing & Sales > Digital Marketing	Intermediate	1	f	2026-03-19 18:43:37.371755	\N
38	1	Google Ads	Marketing & Sales > Digital Marketing	Intermediate	1	f	2026-03-19 18:43:37.60933	\N
\.


--
-- Data for Name: candidate_strengths; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_strengths (id, candidate_id, type, title, description, created_at) FROM stdin;
1	1	strength	Technical Problem Solving	Ability to break down complex problems into manageable components and deliver efficient solutions under pressure.	2026-03-19 06:11:44.954392
2	1	strength	Cross-functional Collaboration	Strong experience working with product managers, designers, and QA teams to deliver cohesive software products.	2026-03-19 06:11:44.954392
3	1	strength	Continuous Learning	Proactively learn new technologies and apply them to improve system performance and developer experience.	2026-03-19 06:11:44.954392
4	1	improvement	Public Speaking	Working on improving presentation skills for technical conferences and client demos.	2026-03-19 06:11:44.954392
5	1	improvement	Time Estimation	Developing better habits for estimating task timelines, especially for complex features requiring R&D.	2026-03-19 06:11:44.954392
6	1	strength	Leadership	Strong leader	2026-03-19 06:56:25.458856
7	1	improvement	Public Speaking		2026-03-19 07:09:17.81772
8	3	strength	User-Centered Design Thinking	I approach every project by deeply understanding user needs through research, empathy mapping, and iterative testing.	2026-03-19 10:43:18.977838
9	3	strength	Cross-functional Collaboration	Skilled at working with engineers, PMs, and stakeholders to translate business goals into elegant design solutions.	2026-03-19 10:43:18.977838
10	3	improvement	Motion Design	Currently improving my skills in micro-interactions and animation using Lottie and After Effects.	2026-03-19 10:43:18.977838
11	3	improvement	Frontend Development	Learning React to better bridge the gap between design and development.	2026-03-19 10:43:18.977838
12	4	strength	System Architecture	Strong ability to design scalable, maintainable systems from scratch. Experienced in microservices, event-driven architecture, and cloud-native patterns.	2026-03-19 10:44:22.962429
13	4	strength	Technical Leadership	Proven track record of leading engineering teams, conducting code reviews, and establishing best practices that improve team velocity.	2026-03-19 10:44:22.962429
14	4	strength	Problem Solving	Competitive programming background with strong analytical skills. Consistently deliver optimized solutions under tight deadlines.	2026-03-19 10:44:22.962429
15	4	improvement	Public Speaking	Working on improving conference speaking skills. Presented at 2 local meetups so far, aiming for larger conferences.	2026-03-19 10:44:22.962429
16	4	improvement	Mobile Development	Expanding into React Native to become a more versatile full-stack developer.	2026-03-19 10:44:22.962429
17	5	strength	Data-Driven Decision Making	I excel at turning complex data into clear, actionable insights that drive business strategy and measurable outcomes.	2026-03-19 10:45:30.90147
18	5	strength	Stakeholder Communication	Strong ability to bridge the gap between technical teams and business leaders, ensuring alignment and clarity at every level.	2026-03-19 10:45:30.90147
19	5	strength	Domain Expertise in Banking	Deep understanding of retail banking, digital payments, and fintech regulations in Pakistan.	2026-03-19 10:45:30.90147
20	5	improvement	Technical SQL & Python Skills	Continuously deepening my technical data skills to handle more complex analytical challenges independently.	2026-03-19 10:45:30.90147
21	5	improvement	Product Management	Transitioning from pure BA to product thinking - taking courses on product strategy and roadmapping.	2026-03-19 10:45:30.90147
\.


--
-- Data for Name: employer_requirements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employer_requirements (id, employer_id, company_name, contact_person, contact_email, contact_phone, job_title, department, job_category, job_subcategory, number_of_positions, job_type, work_mode, location, experience_min, experience_max, required_education, required_degree, required_skills, skill_ids, preferred_certifications, salary_min, salary_max, salary_negotiable, joining_date, job_description, responsibilities, additional_requirements, benefits, status, priority, converted_job_id, admin_notes, submitted_by, created_at, updated_at, terms_and_conditions, proposed_charges, charges_type, charges_notes, payment_status, payments) FROM stdin;
1	\N	TestPayCo	Ali Khan	\N	\N	Payment Test Role	\N	\N	\N	1	Full-time	On-site	\N	\N	\N	\N	\N	[]	[]	[]	\N	\N	f	\N	\N	\N	\N	\N	submitted	normal	\N	\N	\N	2026-03-26 10:21:55.09547	2026-03-26 10:30:45.524	Standard recruitment terms. 30-day guarantee.	8.33	percentage	1-month salary equivalent	partial	[{"date": "2026-03-26", "notes": "First installment", "amount": 25000, "method": "bank_transfer", "reference": "TXN-12345"}, {"date": "2026-03-27", "notes": "Second installment", "amount": 25000, "method": "cheque", "reference": "CHQ-789"}]
\.


--
-- Data for Name: employers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employers (id, employer_name, email, phone, designation, company_name, industry, company_size, website, location, about_company, is_active, created_at, updated_at) FROM stdin;
1	Ali Khan	ali@techcorp.com	+92 300 1234567	CTO	TechCorp Pakistan	Technology	51-200	https://techcorp.pk	Lahore, Pakistan	Leading technology company in Pakistan specializing in AI and machine learning solutions.	t	2026-03-26 08:45:36.281938	2026-03-26 08:45:36.281938
2	Sarah Ahmed	sarah@globalfinance.com	+92 321 9876543	HR Director	Global Finance Ltd	Finance	201-500	https://globalfinance.com	Karachi, Pakistan	A leading financial services company providing investment banking, wealth management, and advisory services across South Asia.	t	2026-03-26 08:45:46.919837	2026-03-26 08:45:46.919837
3	Omar Malik	omar@healthplus.pk	+92 333 5556677	CEO	HealthPlus Medical	Healthcare	501-1000	\N	Islamabad, Pakistan	HealthPlus Medical is a chain of hospitals and clinics providing affordable healthcare across Pakistan with a focus on preventive medicine and digital health solutions.	t	2026-03-26 08:45:46.960451	2026-03-26 08:45:46.960451
4	Test Employer	test@example.com		VP of Engineering	Test Corp						t	2026-03-26 08:47:23.038614	2026-03-26 08:47:37.878
\.


--
-- Data for Name: interview_evaluations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.interview_evaluations (id, candidate_id, job_id, application_id, interview_date, interview_round, interview_type, interviewer_name, general_notes, profile_insights, skills_evaluation, other_evaluation, red_flags, red_flag_other, overall_rating, final_decision, created_at, updated_at, candidate_skills_evaluation) FROM stdin;
1	40	18	\N	2026-03-22	1	physical	Test Interviewer	\N	{"whenCanJoin": "", "areasOfStrength": "", "lastDrawnSalary": "", "currentJobStatus": "No Experience", "salaryExpectation": "", "areasOfImprovement": ""}	[]	[{"area": "Knowledge", "rating": "good", "remarks": ""}, {"area": "Communication", "rating": "", "remarks": ""}, {"area": "Experience Fit", "rating": "", "remarks": ""}, {"area": "Attitude", "rating": "", "remarks": ""}, {"area": "Aptitude", "rating": "", "remarks": ""}]	["Poor Communication"]	\N	good	recommended	2026-03-22 21:12:37.810402	2026-03-22 21:12:37.810402	[]
2	4	3	\N	2026-03-22	1	online	Abdu	\N	{"whenCanJoin": "2 months", "areasOfStrength": "System Architecture, Technical Leadership, Problem Solving", "lastDrawnSalary": "90000", "currentJobStatus": "Not Currently Employed", "salaryExpectation": "400000", "areasOfImprovement": "Public Speaking, Mobile Development"}	[{"skill": "Node.js", "rating": "average", "remarks": ""}, {"skill": "Express.js", "rating": "good", "remarks": ""}, {"skill": "PostgreSQL", "rating": "excellent", "remarks": ""}, {"skill": "MongoDB", "rating": "strong", "remarks": ""}, {"skill": "REST APIs", "rating": "", "remarks": ""}]	[{"area": "Knowledge", "rating": "good", "remarks": ""}, {"area": "Communication", "rating": "", "remarks": ""}, {"area": "Experience Fit", "rating": "", "remarks": ""}, {"area": "Attitude", "rating": "excellent", "remarks": ""}, {"area": "Aptitude", "rating": "good", "remarks": ""}]	["Poor Communication", "Low Confidence", "Other", "Not Relevant"]	\N	excellent	\N	2026-03-22 21:17:30.632335	2026-03-22 21:17:30.632335	[]
3	40	18	\N	2026-03-26	2	physical	John Smith	\N	{"whenCanJoin": "", "areasOfStrength": "", "lastDrawnSalary": "", "currentJobStatus": "No Experience", "salaryExpectation": "", "areasOfImprovement": ""}	[]	[{"area": "Communication Skills", "rating": "", "remarks": ""}, {"area": "Problem Solving", "rating": "", "remarks": ""}, {"area": "Cultural Fit", "rating": "", "remarks": ""}, {"area": "Leadership Potential", "rating": "", "remarks": ""}, {"area": "Team Collaboration", "rating": "", "remarks": ""}]	[]	\N	strong	recommended	2026-03-26 09:18:32.647352	2026-03-26 09:18:32.647352	[]
\.


--
-- Data for Name: job_applications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_applications (id, candidate_id, job_id, status, cover_letter, applied_at, interview_date, recruiter_notes, updated_at) FROM stdin;
1	1	4	applied	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
2	2	4	screening	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
3	3	4	shortlisted	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
4	4	4	screening	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
5	1	11	offered	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
6	2	11	applied	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
7	3	11	shortlisted	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
8	4	11	rejected	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
9	1	14	screening	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
10	2	14	offered	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
11	3	14	interview	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
12	4	14	interview	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
13	1	3	shortlisted	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
14	2	3	applied	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
15	3	3	interview	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
16	4	3	interview	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
17	1	5	shortlisted	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
18	2	5	interview	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
19	3	5	applied	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
20	4	5	applied	\N	2026-03-20 20:19:02.770114	\N	\N	2026-03-20 20:19:02.770114
21	1	1	pending	I am very interested in this role and believe my skills are a great match.	2026-03-21 16:15:07.747448	\N	\N	2026-03-21 16:15:07.747448
22	40	18	applied	\N	2026-03-22 21:11:56.161242	\N	\N	2026-03-22 21:11:56.161242
\.


--
-- Data for Name: job_applications_ext; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_applications_ext (id, candidate_id, job_id, status, pipeline_stage, match_score, screening_score, screening_insights, cover_letter, source, applied_at, updated_at) FROM stdin;
\.


--
-- Data for Name: job_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_categories (id, name, parent_id, created_at) FROM stdin;
\.


--
-- Data for Name: job_pipeline; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_pipeline (id, application_id, job_id, candidate_id, stage, updated_by, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: job_skills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_skills (id, job_id, skill_id, skill_name, category_name, subcategory_name, created_at) FROM stdin;
\.


--
-- Data for Name: master_skill_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.master_skill_categories (id, name, created_at) FROM stdin;
1	IT & Software	2026-03-20 22:52:54.140952
2	Data & Analytics	2026-03-20 22:52:54.243332
3	Design & Creative	2026-03-20 22:52:54.264839
4	Accounting & Audit	2026-03-20 22:52:54.288602
5	Marketing & Sales	2026-03-20 22:52:54.313277
6	Human Resources	2026-03-20 22:52:54.331168
7	Finance & Banking	2026-03-20 22:52:54.349516
8	Engineering	2026-03-20 22:52:54.370622
9	Healthcare & Medical	2026-03-20 22:52:54.394608
10	Education & Training	2026-03-20 22:52:54.412919
11	Legal & Compliance	2026-03-20 22:52:54.425875
12	Supply Chain & Logistics	2026-03-20 22:52:54.437881
13	Management & Leadership	2026-03-20 22:52:54.451061
\.


--
-- Data for Name: master_skill_subcategories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.master_skill_subcategories (id, category_id, name, created_at) FROM stdin;
1	1	Frontend Development	2026-03-20 22:52:54.176319
2	1	Backend Development	2026-03-20 22:52:54.196937
3	1	Mobile Development	2026-03-20 22:52:54.204173
4	1	Database & Storage	2026-03-20 22:52:54.211331
5	1	Cloud & DevOps	2026-03-20 22:52:54.218418
6	1	Quality Assurance	2026-03-20 22:52:54.224342
7	1	Cybersecurity	2026-03-20 22:52:54.23151
8	1	ERP & CRM	2026-03-20 22:52:54.23715
9	2	Data Science	2026-03-20 22:52:54.246109
10	2	Business Intelligence	2026-03-20 22:52:54.252529
11	2	Big Data	2026-03-20 22:52:54.259363
12	3	UI/UX Design	2026-03-20 22:52:54.26691
13	3	Graphic Design	2026-03-20 22:52:54.272593
14	3	Motion & Video	2026-03-20 22:52:54.277555
15	3	3D & Animation	2026-03-20 22:52:54.28315
16	4	Financial Accounting	2026-03-20 22:52:54.291487
17	4	Auditing	2026-03-20 22:52:54.297085
18	4	Taxation	2026-03-20 22:52:54.303259
19	4	Cost & Management	2026-03-20 22:52:54.308142
20	5	Digital Marketing	2026-03-20 22:52:54.315575
21	5	Sales	2026-03-20 22:52:54.320479
22	5	Brand & Content	2026-03-20 22:52:54.325626
23	6	Recruitment & Talent	2026-03-20 22:52:54.333978
24	6	HR Operations	2026-03-20 22:52:54.339157
25	6	Training & Development	2026-03-20 22:52:54.345237
26	7	Corporate Finance	2026-03-20 22:52:54.352068
27	7	Banking Operations	2026-03-20 22:52:54.36058
28	7	Insurance	2026-03-20 22:52:54.365633
29	8	Civil Engineering	2026-03-20 22:52:54.373283
30	8	Electrical Engineering	2026-03-20 22:52:54.378565
31	8	Mechanical Engineering	2026-03-20 22:52:54.384047
32	8	Chemical Engineering	2026-03-20 22:52:54.389174
33	9	Clinical	2026-03-20 22:52:54.397603
34	9	Healthcare IT	2026-03-20 22:52:54.403165
35	9	Nursing & Support	2026-03-20 22:52:54.408532
36	10	Teaching	2026-03-20 22:52:54.414899
37	10	Research	2026-03-20 22:52:54.420842
38	11	Legal Practice	2026-03-20 22:52:54.428227
39	11	Compliance & Risk	2026-03-20 22:52:54.432742
40	12	Supply Chain	2026-03-20 22:52:54.440589
41	12	Logistics	2026-03-20 22:52:54.445578
42	13	Project Management	2026-03-20 22:52:54.453265
43	13	General Management	2026-03-20 22:52:54.45845
44	13	Soft Skills	2026-03-20 22:52:54.463002
\.


--
-- Data for Name: master_skills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.master_skills (id, category_id, subcategory_id, name, created_at) FROM stdin;
1	1	1	HTML	2026-03-20 22:52:54.182021
2	1	1	CSS	2026-03-20 22:52:54.182021
3	1	1	JavaScript	2026-03-20 22:52:54.182021
4	1	1	TypeScript	2026-03-20 22:52:54.182021
5	1	1	React	2026-03-20 22:52:54.182021
6	1	1	Angular	2026-03-20 22:52:54.182021
7	1	1	Vue.js	2026-03-20 22:52:54.182021
8	1	1	Next.js	2026-03-20 22:52:54.182021
9	1	1	Svelte	2026-03-20 22:52:54.182021
10	1	1	Tailwind CSS	2026-03-20 22:52:54.182021
11	1	1	Bootstrap	2026-03-20 22:52:54.182021
12	1	1	SASS/SCSS	2026-03-20 22:52:54.182021
13	1	1	jQuery	2026-03-20 22:52:54.182021
14	1	1	Redux	2026-03-20 22:52:54.182021
15	1	1	Webpack	2026-03-20 22:52:54.182021
16	1	1	Vite	2026-03-20 22:52:54.182021
17	1	2	Node.js	2026-03-20 22:52:54.200742
18	1	2	Express.js	2026-03-20 22:52:54.200742
19	1	2	Python	2026-03-20 22:52:54.200742
20	1	2	Django	2026-03-20 22:52:54.200742
21	1	2	Flask	2026-03-20 22:52:54.200742
22	1	2	Java	2026-03-20 22:52:54.200742
23	1	2	Spring Boot	2026-03-20 22:52:54.200742
24	1	2	PHP	2026-03-20 22:52:54.200742
25	1	2	Laravel	2026-03-20 22:52:54.200742
26	1	2	Ruby on Rails	2026-03-20 22:52:54.200742
27	1	2	Go	2026-03-20 22:52:54.200742
28	1	2	Rust	2026-03-20 22:52:54.200742
29	1	2	C#	2026-03-20 22:52:54.200742
30	1	2	.NET	2026-03-20 22:52:54.200742
31	1	2	GraphQL	2026-03-20 22:52:54.200742
32	1	2	REST API	2026-03-20 22:52:54.200742
262	8	32	GMP	2026-03-20 22:52:54.391706
33	1	3	React Native	2026-03-20 22:52:54.207761
34	1	3	Flutter	2026-03-20 22:52:54.207761
35	1	3	Swift	2026-03-20 22:52:54.207761
36	1	3	Kotlin	2026-03-20 22:52:54.207761
37	1	3	Dart	2026-03-20 22:52:54.207761
38	1	3	Ionic	2026-03-20 22:52:54.207761
39	1	3	Xamarin	2026-03-20 22:52:54.207761
40	1	3	Objective-C	2026-03-20 22:52:54.207761
41	1	3	Android SDK	2026-03-20 22:52:54.207761
42	1	3	iOS Development	2026-03-20 22:52:54.207761
43	1	4	PostgreSQL	2026-03-20 22:52:54.215658
44	1	4	MySQL	2026-03-20 22:52:54.215658
45	1	4	MongoDB	2026-03-20 22:52:54.215658
46	1	4	Redis	2026-03-20 22:52:54.215658
47	1	4	Firebase	2026-03-20 22:52:54.215658
48	1	4	SQLite	2026-03-20 22:52:54.215658
49	1	4	Oracle	2026-03-20 22:52:54.215658
50	1	4	SQL Server	2026-03-20 22:52:54.215658
51	1	4	DynamoDB	2026-03-20 22:52:54.215658
52	1	4	Elasticsearch	2026-03-20 22:52:54.215658
53	1	4	Cassandra	2026-03-20 22:52:54.215658
54	1	5	AWS	2026-03-20 22:52:54.221329
55	1	5	Azure	2026-03-20 22:52:54.221329
56	1	5	Google Cloud	2026-03-20 22:52:54.221329
57	1	5	Docker	2026-03-20 22:52:54.221329
58	1	5	Kubernetes	2026-03-20 22:52:54.221329
59	1	5	CI/CD	2026-03-20 22:52:54.221329
60	1	5	Jenkins	2026-03-20 22:52:54.221329
61	1	5	Terraform	2026-03-20 22:52:54.221329
62	1	5	Ansible	2026-03-20 22:52:54.221329
63	1	5	Linux	2026-03-20 22:52:54.221329
64	1	5	Nginx	2026-03-20 22:52:54.221329
65	1	5	Apache	2026-03-20 22:52:54.221329
66	1	5	GitHub Actions	2026-03-20 22:52:54.221329
67	1	5	GitLab CI	2026-03-20 22:52:54.221329
68	1	6	Selenium	2026-03-20 22:52:54.228248
69	1	6	Cypress	2026-03-20 22:52:54.228248
70	1	6	Jest	2026-03-20 22:52:54.228248
71	1	6	Mocha	2026-03-20 22:52:54.228248
72	1	6	Playwright	2026-03-20 22:52:54.228248
73	1	6	Appium	2026-03-20 22:52:54.228248
74	1	6	JUnit	2026-03-20 22:52:54.228248
75	1	6	TestNG	2026-03-20 22:52:54.228248
76	1	6	Postman	2026-03-20 22:52:54.228248
77	1	6	Load Testing	2026-03-20 22:52:54.228248
78	1	6	Manual Testing	2026-03-20 22:52:54.228248
79	1	7	Network Security	2026-03-20 22:52:54.234487
80	1	7	Penetration Testing	2026-03-20 22:52:54.234487
81	1	7	SIEM	2026-03-20 22:52:54.234487
82	1	7	Firewall Management	2026-03-20 22:52:54.234487
83	1	7	Ethical Hacking	2026-03-20 22:52:54.234487
84	1	7	SOC	2026-03-20 22:52:54.234487
85	1	7	Vulnerability Assessment	2026-03-20 22:52:54.234487
86	1	7	ISO 27001	2026-03-20 22:52:54.234487
87	1	7	OWASP	2026-03-20 22:52:54.234487
88	1	8	SAP	2026-03-20 22:52:54.240264
89	1	8	Oracle ERP	2026-03-20 22:52:54.240264
90	1	8	Salesforce	2026-03-20 22:52:54.240264
91	1	8	HubSpot	2026-03-20 22:52:54.240264
92	1	8	Zoho CRM	2026-03-20 22:52:54.240264
93	1	8	Microsoft Dynamics	2026-03-20 22:52:54.240264
94	1	8	Odoo	2026-03-20 22:52:54.240264
95	1	8	NetSuite	2026-03-20 22:52:54.240264
96	2	9	Machine Learning	2026-03-20 22:52:54.249179
97	2	9	Deep Learning	2026-03-20 22:52:54.249179
98	2	9	TensorFlow	2026-03-20 22:52:54.249179
99	2	9	PyTorch	2026-03-20 22:52:54.249179
100	2	9	Pandas	2026-03-20 22:52:54.249179
101	2	9	NumPy	2026-03-20 22:52:54.249179
102	2	9	Scikit-learn	2026-03-20 22:52:54.249179
103	2	9	NLP	2026-03-20 22:52:54.249179
104	2	9	Computer Vision	2026-03-20 22:52:54.249179
105	2	9	Data Analysis	2026-03-20 22:52:54.249179
106	2	9	R	2026-03-20 22:52:54.249179
107	2	9	Jupyter	2026-03-20 22:52:54.249179
108	2	10	Power BI	2026-03-20 22:52:54.256089
109	2	10	Tableau	2026-03-20 22:52:54.256089
110	2	10	Looker	2026-03-20 22:52:54.256089
111	2	10	Google Data Studio	2026-03-20 22:52:54.256089
112	2	10	QlikView	2026-03-20 22:52:54.256089
113	2	10	SSRS	2026-03-20 22:52:54.256089
114	2	10	Crystal Reports	2026-03-20 22:52:54.256089
115	2	10	Data Warehousing	2026-03-20 22:52:54.256089
116	2	11	Hadoop	2026-03-20 22:52:54.261925
117	2	11	Spark	2026-03-20 22:52:54.261925
118	2	11	Kafka	2026-03-20 22:52:54.261925
119	2	11	Hive	2026-03-20 22:52:54.261925
120	2	11	Airflow	2026-03-20 22:52:54.261925
121	2	11	Databricks	2026-03-20 22:52:54.261925
122	2	11	Snowflake	2026-03-20 22:52:54.261925
123	2	11	ETL Pipelines	2026-03-20 22:52:54.261925
124	3	12	Figma	2026-03-20 22:52:54.270148
125	3	12	Adobe XD	2026-03-20 22:52:54.270148
126	3	12	Sketch	2026-03-20 22:52:54.270148
127	3	12	InVision	2026-03-20 22:52:54.270148
128	3	12	Wireframing	2026-03-20 22:52:54.270148
129	3	12	Prototyping	2026-03-20 22:52:54.270148
130	3	12	User Research	2026-03-20 22:52:54.270148
131	3	12	Responsive Design	2026-03-20 22:52:54.270148
132	3	12	Accessibility	2026-03-20 22:52:54.270148
133	3	12	Design Systems	2026-03-20 22:52:54.270148
134	3	13	Photoshop	2026-03-20 22:52:54.27532
135	3	13	Illustrator	2026-03-20 22:52:54.27532
136	3	13	InDesign	2026-03-20 22:52:54.27532
137	3	13	Canva	2026-03-20 22:52:54.27532
138	3	13	CorelDRAW	2026-03-20 22:52:54.27532
139	3	13	Brand Identity	2026-03-20 22:52:54.27532
140	3	13	Typography	2026-03-20 22:52:54.27532
141	3	13	Print Design	2026-03-20 22:52:54.27532
142	3	14	After Effects	2026-03-20 22:52:54.28044
143	3	14	Premiere Pro	2026-03-20 22:52:54.28044
144	3	14	DaVinci Resolve	2026-03-20 22:52:54.28044
145	3	14	Final Cut Pro	2026-03-20 22:52:54.28044
146	3	14	Blender	2026-03-20 22:52:54.28044
147	3	14	Cinema 4D	2026-03-20 22:52:54.28044
148	3	14	Motion Graphics	2026-03-20 22:52:54.28044
149	3	14	Video Editing	2026-03-20 22:52:54.28044
150	3	15	3ds Max	2026-03-20 22:52:54.285553
151	3	15	Maya	2026-03-20 22:52:54.285553
152	3	15	Blender 3D	2026-03-20 22:52:54.285553
153	3	15	ZBrush	2026-03-20 22:52:54.285553
154	3	15	Unity 3D	2026-03-20 22:52:54.285553
155	3	15	Unreal Engine	2026-03-20 22:52:54.285553
156	3	15	AR/VR Design	2026-03-20 22:52:54.285553
157	4	16	General Ledger	2026-03-20 22:52:54.294633
158	4	16	Accounts Payable	2026-03-20 22:52:54.294633
159	4	16	Accounts Receivable	2026-03-20 22:52:54.294633
160	4	16	Financial Statements	2026-03-20 22:52:54.294633
161	4	16	GAAP	2026-03-20 22:52:54.294633
162	4	16	IFRS	2026-03-20 22:52:54.294633
163	4	16	QuickBooks	2026-03-20 22:52:54.294633
164	4	16	Xero	2026-03-20 22:52:54.294633
165	4	16	Tally	2026-03-20 22:52:54.294633
166	4	17	Internal Audit	2026-03-20 22:52:54.299948
167	4	17	External Audit	2026-03-20 22:52:54.299948
168	4	17	Risk Assessment	2026-03-20 22:52:54.299948
169	4	17	Compliance Audit	2026-03-20 22:52:54.299948
170	4	17	SOX Compliance	2026-03-20 22:52:54.299948
171	4	17	Forensic Accounting	2026-03-20 22:52:54.299948
172	4	18	Income Tax	2026-03-20 22:52:54.305854
173	4	18	Sales Tax	2026-03-20 22:52:54.305854
174	4	18	Corporate Tax	2026-03-20 22:52:54.305854
175	4	18	Tax Planning	2026-03-20 22:52:54.305854
176	4	18	FBR Filing	2026-03-20 22:52:54.305854
177	4	18	GST	2026-03-20 22:52:54.305854
178	4	18	Tax Advisory	2026-03-20 22:52:54.305854
179	4	19	Cost Accounting	2026-03-20 22:52:54.310714
180	4	19	Budgeting	2026-03-20 22:52:54.310714
181	4	19	Variance Analysis	2026-03-20 22:52:54.310714
182	4	19	Management Reporting	2026-03-20 22:52:54.310714
183	4	19	ABC Costing	2026-03-20 22:52:54.310714
184	5	20	SEO	2026-03-20 22:52:54.317946
185	5	20	SEM	2026-03-20 22:52:54.317946
186	5	20	Google Ads	2026-03-20 22:52:54.317946
187	5	20	Facebook Ads	2026-03-20 22:52:54.317946
188	5	20	Social Media Marketing	2026-03-20 22:52:54.317946
189	5	20	Email Marketing	2026-03-20 22:52:54.317946
190	5	20	Content Marketing	2026-03-20 22:52:54.317946
191	5	20	Analytics	2026-03-20 22:52:54.317946
192	5	20	Marketing Automation	2026-03-20 22:52:54.317946
193	5	21	B2B Sales	2026-03-20 22:52:54.323139
194	5	21	B2C Sales	2026-03-20 22:52:54.323139
195	5	21	Lead Generation	2026-03-20 22:52:54.323139
196	5	21	CRM Management	2026-03-20 22:52:54.323139
197	5	21	Account Management	2026-03-20 22:52:54.323139
198	5	21	Sales Strategy	2026-03-20 22:52:54.323139
199	5	21	Cold Calling	2026-03-20 22:52:54.323139
200	5	21	Negotiation	2026-03-20 22:52:54.323139
201	5	22	Brand Strategy	2026-03-20 22:52:54.328414
202	5	22	Copywriting	2026-03-20 22:52:54.328414
203	5	22	Content Writing	2026-03-20 22:52:54.328414
204	5	22	Blogging	2026-03-20 22:52:54.328414
205	5	22	PR & Communications	2026-03-20 22:52:54.328414
206	5	22	Influencer Marketing	2026-03-20 22:52:54.328414
207	6	23	Talent Acquisition	2026-03-20 22:52:54.336757
208	6	23	Headhunting	2026-03-20 22:52:54.336757
209	6	23	Employer Branding	2026-03-20 22:52:54.336757
210	6	23	ATS Management	2026-03-20 22:52:54.336757
211	6	23	Interview Skills	2026-03-20 22:52:54.336757
212	6	23	Campus Recruitment	2026-03-20 22:52:54.336757
213	6	24	Payroll Management	2026-03-20 22:52:54.342593
214	6	24	Employee Relations	2026-03-20 22:52:54.342593
215	6	24	HRIS	2026-03-20 22:52:54.342593
216	6	24	Performance Management	2026-03-20 22:52:54.342593
217	6	24	Compensation & Benefits	2026-03-20 22:52:54.342593
218	6	24	HR Policies	2026-03-20 22:52:54.342593
219	6	24	Labor Law	2026-03-20 22:52:54.342593
220	6	25	Learning & Development	2026-03-20 22:52:54.347439
221	6	25	Training Facilitation	2026-03-20 22:52:54.347439
222	6	25	Onboarding	2026-03-20 22:52:54.347439
223	6	25	Organizational Development	2026-03-20 22:52:54.347439
224	6	25	Succession Planning	2026-03-20 22:52:54.347439
225	7	26	Financial Modeling	2026-03-20 22:52:54.357934
226	7	26	Valuation	2026-03-20 22:52:54.357934
227	7	26	M&A	2026-03-20 22:52:54.357934
228	7	26	Investment Banking	2026-03-20 22:52:54.357934
229	7	26	Capital Markets	2026-03-20 22:52:54.357934
230	7	26	Equity Research	2026-03-20 22:52:54.357934
231	7	27	Credit Analysis	2026-03-20 22:52:54.363149
232	7	27	Risk Management	2026-03-20 22:52:54.363149
233	7	27	KYC/AML	2026-03-20 22:52:54.363149
234	7	27	Trade Finance	2026-03-20 22:52:54.363149
235	7	27	Treasury Management	2026-03-20 22:52:54.363149
236	7	27	Loan Processing	2026-03-20 22:52:54.363149
237	7	28	Underwriting	2026-03-20 22:52:54.368034
238	7	28	Claims Management	2026-03-20 22:52:54.368034
239	7	28	Actuarial Science	2026-03-20 22:52:54.368034
240	7	28	Reinsurance	2026-03-20 22:52:54.368034
241	7	28	Policy Administration	2026-03-20 22:52:54.368034
242	8	29	AutoCAD	2026-03-20 22:52:54.375875
243	8	29	Revit	2026-03-20 22:52:54.375875
244	8	29	Structural Analysis	2026-03-20 22:52:54.375875
245	8	29	Surveying	2026-03-20 22:52:54.375875
246	8	29	Project Estimation	2026-03-20 22:52:54.375875
247	8	29	Construction Management	2026-03-20 22:52:54.375875
248	8	30	PLC Programming	2026-03-20 22:52:54.381452
249	8	30	SCADA	2026-03-20 22:52:54.381452
250	8	30	Circuit Design	2026-03-20 22:52:54.381452
251	8	30	Power Systems	2026-03-20 22:52:54.381452
252	8	30	PCB Design	2026-03-20 22:52:54.381452
253	8	30	Embedded Systems	2026-03-20 22:52:54.381452
254	8	31	SolidWorks	2026-03-20 22:52:54.386526
255	8	31	CATIA	2026-03-20 22:52:54.386526
256	8	31	ANSYS	2026-03-20 22:52:54.386526
257	8	31	HVAC	2026-03-20 22:52:54.386526
258	8	31	Thermodynamics	2026-03-20 22:52:54.386526
259	8	31	CNC Programming	2026-03-20 22:52:54.386526
260	8	32	Process Design	2026-03-20 22:52:54.391706
261	8	32	Quality Control	2026-03-20 22:52:54.391706
263	8	32	Petrochemicals	2026-03-20 22:52:54.391706
264	8	32	Environmental Engineering	2026-03-20 22:52:54.391706
265	9	33	Patient Care	2026-03-20 22:52:54.400608
266	9	33	Diagnostics	2026-03-20 22:52:54.400608
267	9	33	Surgery	2026-03-20 22:52:54.400608
268	9	33	Emergency Medicine	2026-03-20 22:52:54.400608
269	9	33	Pharmacy	2026-03-20 22:52:54.400608
270	9	33	Lab Testing	2026-03-20 22:52:54.400608
271	9	33	Radiology	2026-03-20 22:52:54.400608
272	9	34	EMR/EHR Systems	2026-03-20 22:52:54.405873
273	9	34	Medical Coding	2026-03-20 22:52:54.405873
274	9	34	HIPAA Compliance	2026-03-20 22:52:54.405873
275	9	34	Telemedicine	2026-03-20 22:52:54.405873
276	9	34	Health Informatics	2026-03-20 22:52:54.405873
277	9	35	Nursing Care	2026-03-20 22:52:54.410951
278	9	35	ICU Management	2026-03-20 22:52:54.410951
279	9	35	Geriatric Care	2026-03-20 22:52:54.410951
280	9	35	Physiotherapy	2026-03-20 22:52:54.410951
281	9	35	Nutrition & Dietetics	2026-03-20 22:52:54.410951
282	10	36	Curriculum Design	2026-03-20 22:52:54.418159
283	10	36	Lesson Planning	2026-03-20 22:52:54.418159
284	10	36	Classroom Management	2026-03-20 22:52:54.418159
285	10	36	E-Learning	2026-03-20 22:52:54.418159
286	10	36	Assessment Design	2026-03-20 22:52:54.418159
287	10	36	Special Education	2026-03-20 22:52:54.418159
288	10	37	Academic Research	2026-03-20 22:52:54.42344
289	10	37	Grant Writing	2026-03-20 22:52:54.42344
290	10	37	Peer Review	2026-03-20 22:52:54.42344
291	10	37	Data Collection	2026-03-20 22:52:54.42344
292	10	37	Scientific Writing	2026-03-20 22:52:54.42344
293	11	38	Corporate Law	2026-03-20 22:52:54.430628
294	11	38	Contract Drafting	2026-03-20 22:52:54.430628
295	11	38	Litigation	2026-03-20 22:52:54.430628
296	11	38	Intellectual Property	2026-03-20 22:52:54.430628
297	11	38	Labor Law	2026-03-20 22:52:54.430628
298	11	38	Regulatory Compliance	2026-03-20 22:52:54.430628
299	11	39	Risk Assessment	2026-03-20 22:52:54.435313
300	11	39	Anti-Money Laundering	2026-03-20 22:52:54.435313
301	11	39	Data Privacy	2026-03-20 22:52:54.435313
302	11	39	GDPR	2026-03-20 22:52:54.435313
303	11	39	Internal Controls	2026-03-20 22:52:54.435313
304	12	40	Procurement	2026-03-20 22:52:54.442922
305	12	40	Vendor Management	2026-03-20 22:52:54.442922
306	12	40	Inventory Management	2026-03-20 22:52:54.442922
307	12	40	Demand Planning	2026-03-20 22:52:54.442922
308	12	40	SAP MM	2026-03-20 22:52:54.442922
309	12	41	Warehouse Management	2026-03-20 22:52:54.448367
310	12	41	Fleet Management	2026-03-20 22:52:54.448367
311	12	41	Import/Export	2026-03-20 22:52:54.448367
312	12	41	Last Mile Delivery	2026-03-20 22:52:54.448367
313	12	41	Freight Forwarding	2026-03-20 22:52:54.448367
314	13	42	Agile	2026-03-20 22:52:54.456017
315	13	42	Scrum	2026-03-20 22:52:54.456017
316	13	42	Kanban	2026-03-20 22:52:54.456017
317	13	42	Jira	2026-03-20 22:52:54.456017
318	13	42	Trello	2026-03-20 22:52:54.456017
319	13	42	Asana	2026-03-20 22:52:54.456017
320	13	42	Confluence	2026-03-20 22:52:54.456017
321	13	42	Risk Management	2026-03-20 22:52:54.456017
322	13	42	Stakeholder Management	2026-03-20 22:52:54.456017
323	13	42	PMP	2026-03-20 22:52:54.456017
324	13	42	PRINCE2	2026-03-20 22:52:54.456017
325	13	43	Strategic Planning	2026-03-20 22:52:54.460248
326	13	43	Operations Management	2026-03-20 22:52:54.460248
327	13	43	Business Development	2026-03-20 22:52:54.460248
328	13	43	P&L Management	2026-03-20 22:52:54.460248
329	13	43	KPI Tracking	2026-03-20 22:52:54.460248
330	13	44	Communication	2026-03-20 22:52:54.465186
331	13	44	Leadership	2026-03-20 22:52:54.465186
332	13	44	Teamwork	2026-03-20 22:52:54.465186
333	13	44	Problem Solving	2026-03-20 22:52:54.465186
334	13	44	Critical Thinking	2026-03-20 22:52:54.465186
335	13	44	Time Management	2026-03-20 22:52:54.465186
336	13	44	Adaptability	2026-03-20 22:52:54.465186
337	13	44	Creativity	2026-03-20 22:52:54.465186
338	13	44	Negotiation	2026-03-20 22:52:54.465186
339	13	44	Presentation Skills	2026-03-20 22:52:54.465186
340	13	44	Conflict Resolution	2026-03-20 22:52:54.465186
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, candidate_id, type, title, message, is_read, created_at) FROM stdin;
1	1	info	Profile 100% Complete!	Congratulations! Your profile is complete. You're now visible to recruiters.	f	2026-03-19 07:25:44.403066
2	1	job_match	New Job Matches Found	5 new jobs match your profile. Check them out in Jobs for You!	f	2026-03-19 07:25:44.403066
3	2	info	Complete Your Profile	Add your skills and work experience to unlock more job matches.	f	2026-03-19 07:25:44.403066
4	1	application	Application Submitted	Your application for "Senior Full-Stack Developer" at Systems Limited has been submitted successfully.	f	2026-03-21 16:15:07.848079
\.


--
-- Data for Name: published_jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.published_jobs (id, title, company, location, salary_min, salary_max, job_type, work_mode, industry, experience_level, required_experience_years, required_education, required_skills, description, status, posted_by, created_at, salary_negotiable, job_category, job_subcategory, number_of_positions, experience_min, experience_max, required_degree, optional_certifications, required_certifications, required_subjects, job_overview, responsibilities, requirements, benefits, notes, application_deadline, assigned_recruiter_id, created_by_id, last_updated_by_id, updated_at, visibility, auto_close_on_deadline, employer_id, department, joining_date) FROM stdin;
4	DevOps Engineer	TRG Pakistan	Islamabad	180000	300000	Full-time	On-site	Cloud & DevOps	Senior	3	Bachelor	["Docker", "Kubernetes", "AWS", "CI/CD", "Linux"]	About the Role:\nTRG Pakistan needs an experienced DevOps Engineer to manage our cloud infrastructure on AWS and streamline deployment pipelines.\n\nResponsibilities:\n• Design and manage cloud infrastructure on AWS (EC2, S3, RDS, Lambda)\n• Build and maintain CI/CD pipelines using Jenkins, GitHub Actions, or GitLab CI\n• Implement Infrastructure as Code using Terraform and CloudFormation\n• Monitor system performance using Prometheus, Grafana, and CloudWatch\n• Ensure 99.9% uptime for production services\n• Implement security best practices and disaster recovery plans\n\nRequirements:\n• 3+ years of DevOps/SRE experience\n• Strong knowledge of AWS services, Docker, and Kubernetes\n• Experience with Terraform, Ansible, or similar IaC tools\n• Proficiency in Linux administration and shell scripting\n• Understanding of networking, DNS, and load balancing\n\nBenefits:\n• PKR 180K–300K/month\n• On-site role at Islamabad office\n• Comprehensive health insurance\n• Annual bonuses up to 2 months salary\n• Dedicated learning budget\n• Company-provided laptop and peripherals	active	TRG HR Team	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
11	Business Analyst	Habib Bank Limited	Karachi	120000	200000	Full-time	On-site	Banking & Finance	Mid	2	Bachelor	["Requirements Gathering", "SQL", "Documentation", "Stakeholder Management", "Agile"]	About the Role:\nHabib Bank Limited (HBL), Pakistan's largest private bank, is hiring a Business Analyst to bridge the gap between business needs and technology solutions.\n\nResponsibilities:\n• Gather and document business requirements from stakeholders across departments\n• Create detailed functional specifications, process flow diagrams, and use cases\n• Analyze data trends and prepare reports for senior management\n• Facilitate workshops and meetings with business and IT teams\n• Support UAT (User Acceptance Testing) and manage change requests\n• Identify process improvement opportunities and recommend solutions\n\nRequirements:\n• 3+ years of business analysis experience, preferably in banking/finance\n• Proficiency in tools like Jira, Confluence, Visio, and Excel\n• Strong understanding of banking products (retail, corporate, digital)\n• Excellent verbal and written communication skills\n• MBA or BBA from a reputable institution preferred\n\nBenefits:\n• PKR 120K–200K/month\n• On-site at HBL Head Office, Karachi\n• Comprehensive medical coverage for family\n• Annual bonuses (2-3 months salary)\n• Subsidized car financing\n• Provident fund and gratuity	active	HBL Human Resources	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
14	Digital Marketing Specialist	Daraz Pakistan	Lahore	80000	150000	Full-time	Hybrid	Social Media Marketing	Mid	2	Bachelor	["SEO", "SEM", "Google Analytics", "Social Media", "Content Marketing"]	About the Role:\nDaraz Pakistan (Alibaba Group) is looking for a Digital Marketing Specialist to drive growth across multiple digital channels for Pakistan's largest e-commerce platform.\n\nResponsibilities:\n• Plan and execute digital marketing campaigns across Google Ads, Meta, and TikTok\n• Manage SEO strategy and optimize website content for organic traffic growth\n• Analyze campaign performance using Google Analytics and internal dashboards\n• Create engaging content for social media (Instagram, Facebook, TikTok, YouTube)\n• Manage email marketing campaigns and marketing automation workflows\n• Collaborate with the creative team on ad creatives and landing pages\n\nRequirements:\n• 2+ years of digital marketing experience\n• Google Ads and Meta Blueprint certifications preferred\n• Strong analytical skills with experience in Google Analytics and Data Studio\n• Knowledge of SEO best practices and tools (Ahrefs, SEMrush)\n• Excellent English communication and copywriting skills\n\nBenefits:\n• PKR 80K–150K/month\n• On-site at Daraz Hub, Lahore\n• Alibaba Group employee benefits\n• Health and dental insurance\n• Employee shopping discounts (up to 40%)\n• Fast-track career growth in e-commerce	active	Daraz HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
3	Backend Developer (Node.js)	Arbisoft	Lahore	130000	220000	Full-time	Hybrid	IT & Software Development	Mid	2	Bachelor	["Node.js", "Express.js", "PostgreSQL", "MongoDB", "REST APIs"]	About the Role:\nArbisoft is hiring a Backend Developer to work on our SaaS platform used by thousands of businesses globally.\n\nResponsibilities:\n• Design, develop, and maintain scalable RESTful APIs using Node.js and Express\n• Build and optimize PostgreSQL and MongoDB database schemas\n• Implement authentication, authorization, and security best practices\n• Create microservices architecture for high-traffic applications\n• Write automated tests and maintain 80%+ code coverage\n• Participate in system design discussions and architectural decisions\n\nRequirements:\n• 2+ years of backend development experience with Node.js\n• Proficiency in PostgreSQL, MongoDB, and Redis\n• Understanding of REST API design principles and best practices\n• Experience with Docker, message queues, and cloud platforms\n• Strong debugging and problem-solving skills\n\nBenefits:\n• PKR 130K–220K/month\n• Hybrid work model (3 days office, 2 days remote)\n• Health insurance coverage\n• Performance-based bonuses\n• Free gym membership\n• Sponsored certifications and training	active	Arbisoft HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
5	Mobile App Developer (React Native)	Tkxel	Lahore	150000	250000	Full-time	Remote	Mobile App Development	Mid	2	Bachelor	["React Native", "JavaScript", "TypeScript", "iOS", "Android"]	About the Role:\nTkxel is looking for a Mobile App Developer specializing in React Native to build cross-platform mobile apps for our global client base.\n\nResponsibilities:\n• Develop cross-platform mobile applications using React Native\n• Implement native modules for iOS and Android when needed\n• Integrate third-party APIs and push notification services\n• Optimize app performance, memory usage, and battery consumption\n• Publish and maintain apps on App Store and Google Play Store\n• Work with UX designers to implement smooth animations and transitions\n\nRequirements:\n• 2+ years of React Native development experience\n• Published apps on App Store or Google Play\n• Knowledge of native iOS (Swift) or Android (Kotlin) development\n• Experience with state management (Redux, MobX) and navigation libraries\n• Familiarity with RESTful APIs and real-time communication (WebSockets)\n\nBenefits:\n• PKR 150K–250K/month\n• Remote work flexibility\n• Medical insurance for the entire family\n• Annual conference attendance sponsorship\n• Stock options available after 1 year\n• Quarterly team outings	active	Tkxel Hiring	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
8	Software QA Engineer	Confiz	Lahore	80000	140000	Full-time	Remote	Quality Assurance & Testing	Junior	1	Bachelor	["Manual Testing", "Selenium", "Postman", "JIRA", "Test Cases"]	About the Role:\nConfiz is looking for a Software QA Engineer to ensure quality across our enterprise software products delivered to Fortune 500 clients.\n\nResponsibilities:\n• Design and execute comprehensive test plans for web and mobile applications\n• Write automated test scripts using Selenium, Cypress, or Playwright\n• Perform API testing using Postman and REST Assured\n• Set up and maintain CI/CD test automation pipelines\n• Track and report bugs using Jira with detailed reproduction steps\n• Conduct performance and load testing using JMeter or k6\n\nRequirements:\n• 2+ years of QA/testing experience\n• Proficiency in at least one automation framework (Selenium, Cypress, Playwright)\n• Experience with API testing and SQL database verification\n• ISTQB certification is preferred\n• Strong analytical and documentation skills\n\nBenefits:\n• PKR 100K–160K/month\n• On-site at Lahore DHA office\n• Complete medical coverage\n• Annual performance bonuses\n• Paid professional certifications\n• Company transport service	active	Confiz Recruitment	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
9	PHP Laravel Developer	Contour Software	Karachi	90000	160000	Full-time	On-site	IT & Software Development	Mid	2	Bachelor	["PHP", "Laravel", "MySQL", "REST APIs", "JavaScript"]	About the Role:\nContour Software is hiring a PHP Laravel Developer to build and maintain web applications for our portfolio of 40+ global software companies.\n\nResponsibilities:\n• Develop and maintain web applications using PHP 8 and Laravel framework\n• Build RESTful APIs and integrate with third-party services\n• Write clean, well-documented, and testable code\n• Optimize application performance and database queries\n• Participate in code reviews and contribute to coding standards\n• Work in an Agile/Scrum team with 2-week sprint cycles\n\nRequirements:\n• 2+ years of experience with PHP and Laravel\n• Strong knowledge of MySQL/PostgreSQL databases\n• Experience with Vue.js or React for frontend development\n• Understanding of OOP principles, design patterns, and SOLID\n• Familiarity with Git, Docker, and deployment workflows\n\nBenefits:\n• PKR 80K–150K/month\n• Hybrid work model\n• Medical and dental insurance\n• Quarterly bonuses based on company performance\n• Free meals and snacks at office\n• Annual team trips	active	Contour Software HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
1	Senior Full-Stack Developer	Systems Limited	Karachi	200000	350000	Full-time	Hybrid	IT & Software Development	Senior	4	Bachelor	["React", "Node.js", "TypeScript", "PostgreSQL", "REST APIs"]	About the Role:\nWe are looking for a Senior Full-Stack Developer to lead development of scalable web applications at Systems Limited, Pakistan's largest IT company.\n\nResponsibilities:\n• Architect and build complex web applications using React, Node.js, and TypeScript\n• Design and optimize PostgreSQL databases and RESTful APIs\n• Mentor junior developers and conduct code reviews\n• Collaborate with product managers and designers to deliver high-quality features\n• Implement CI/CD pipelines and ensure deployment best practices\n• Write comprehensive unit and integration tests\n\nRequirements:\n• 4+ years of experience in full-stack web development\n• Strong proficiency in React, Node.js, TypeScript, and PostgreSQL\n• Experience with cloud services (AWS/Azure/GCP)\n• Excellent problem-solving and communication skills\n• Bachelor's degree in Computer Science or related field\n\nBenefits:\n• Competitive salary (PKR 200K–350K/month)\n• Health insurance for you and your family\n• Annual performance bonuses\n• Flexible hybrid work arrangement\n• Professional development budget\n• 20 paid leave days per year	active	Systems Limited HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
12	Flutter Developer	Folio3	Karachi	120000	200000	Full-time	Remote	Mobile App Development	Mid	2	Bachelor	["Flutter", "Dart", "Firebase", "REST APIs", "Android"]	About the Role:\nFolio3 is hiring a Flutter Developer to build beautiful, high-performance cross-platform mobile applications for international clients.\n\nResponsibilities:\n• Build cross-platform mobile apps using Flutter and Dart\n• Implement complex UI designs with custom animations and transitions\n• Integrate RESTful APIs, Firebase, and third-party SDKs\n• Write unit tests and widget tests for reliability\n• Optimize app size, startup time, and frame rendering performance\n• Publish and manage apps on App Store and Google Play\n\nRequirements:\n• 2+ years of Flutter development experience\n• Published Flutter apps on major app stores\n• Knowledge of Dart, state management (BLoC, Riverpod, Provider)\n• Experience with Firebase (Auth, Firestore, Cloud Functions)\n• Understanding of CI/CD for mobile apps (Fastlane, Codemagic)\n\nBenefits:\n• PKR 120K–200K/month\n• Remote work with flexible hours\n• Health and life insurance\n• Annual learning budget of PKR 100K\n• Latest MacBook Pro provided\n• Team building events and hackathons	active	Folio3 Talent Team	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
13	Python Developer	Programmers Force	Islamabad	110000	190000	Full-time	Remote	Data Science & AI	Mid	2	Bachelor	["Python", "Django", "FastAPI", "PostgreSQL", "REST APIs"]	About the Role:\nProgrammers Force is hiring a Python Developer to work on AI/ML-powered enterprise solutions for clients in the US, UK, and Middle East.\n\nResponsibilities:\n• Develop backend services and APIs using Python (Django/FastAPI)\n• Build and deploy machine learning pipelines and NLP models\n• Design and optimize database schemas (PostgreSQL, MongoDB)\n• Create data processing workflows using Celery and Apache Airflow\n• Write comprehensive documentation and technical specifications\n• Collaborate with data scientists and frontend developers\n\nRequirements:\n• 2+ years of Python development experience\n• Proficiency in Django or FastAPI frameworks\n• Experience with ML libraries (scikit-learn, TensorFlow, or PyTorch) is a plus\n• Strong SQL skills and experience with NoSQL databases\n• Familiarity with Docker, Git, and CI/CD pipelines\n\nBenefits:\n• PKR 120K–200K/month\n• Hybrid work model (Lahore office)\n• Complete medical insurance\n• Performance bonuses every quarter\n• Sponsored AWS/GCP certifications\n• Free daily lunch at office	active	PF Recruitment	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
15	Junior Software Engineer	Dubizzle Labs	Lahore	60000	100000	Full-time	Hybrid	IT & Software Development	Junior	0	Bachelor	["JavaScript", "React", "Git", "Problem Solving", "CSS"]	About the Role:\nDubizzle Labs (OLX Group) is hiring Junior Software Engineers for their Lahore development center. Perfect for fresh graduates looking to kickstart their career.\n\nResponsibilities:\n• Write clean, maintainable code in JavaScript/TypeScript or Python\n• Develop features for web applications under senior developer guidance\n• Fix bugs and write unit tests to improve code quality\n• Participate in daily standups and sprint planning meetings\n• Learn and adopt best practices for software development\n• Contribute to code reviews and technical documentation\n\nRequirements:\n• 0-1 years of professional experience (fresh graduates welcome)\n• Bachelor's degree in Computer Science or Software Engineering\n• Basic knowledge of JavaScript, Python, or Java\n• Understanding of data structures, algorithms, and OOP concepts\n• Strong willingness to learn and grow\n• Good English communication skills\n\nBenefits:\n• PKR 60K–100K/month\n• On-site at Lahore office with modern workspace\n• Structured mentorship program with senior engineers\n• Health insurance from day one\n• Free snacks, coffee, and weekly team lunches\n• Clear promotion path with bi-annual reviews\n• Annual salary increments (15-25%)	active	Dubizzle Labs HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
2	React Frontend Developer	10Pearls	Lahore	120000	200000	Full-time	Remote	IT & Software Development	Mid	2	Bachelor	["React", "JavaScript", "TypeScript", "CSS", "Redux"]	About the Role:\n10Pearls is hiring a React Frontend Developer to build modern, responsive UIs for enterprise clients across North America and Europe.\n\nResponsibilities:\n• Develop pixel-perfect, responsive user interfaces using React and TypeScript\n• Implement state management solutions using Redux/Zustand\n• Integrate RESTful and GraphQL APIs with frontend applications\n• Write reusable components and front-end libraries\n• Optimize applications for maximum performance and scalability\n• Collaborate closely with backend engineers and UX designers\n\nRequirements:\n• 2+ years of experience with React and modern JavaScript\n• Strong knowledge of TypeScript, CSS3, and responsive design\n• Familiarity with Redux, React Query, or similar state management\n• Experience with Git, CI/CD pipelines, and agile methodologies\n• Bachelor's degree in Computer Science or equivalent\n\nBenefits:\n• Fully remote work flexibility\n• PKR 120K–200K/month salary\n• Medical and life insurance\n• Learning & development stipend\n• Annual international team meetups\n• Flexible working hours	active	10Pearls Recruitment	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
6	Data Scientist	Jazz	Islamabad	200000	320000	Full-time	Hybrid	Data Science & AI	Senior	3	Master	["Python", "Machine Learning", "SQL", "TensorFlow", "Data Analysis"]	About the Role:\nJazz (Pakistan's leading telecom) is seeking a Data Scientist to build ML models that drive business decisions for 75M+ subscribers.\n\nResponsibilities:\n• Build and deploy machine learning models for customer churn prediction, segmentation, and recommendation systems\n• Analyze large datasets (100M+ records) using Python, SQL, and Spark\n• Create data visualizations and dashboards for executive stakeholders\n• Develop A/B testing frameworks and analyze experiment results\n• Collaborate with product and engineering teams to implement data-driven features\n• Research and implement the latest ML techniques and algorithms\n\nRequirements:\n• 3+ years of experience in data science or machine learning\n• Proficiency in Python (NumPy, Pandas, Scikit-learn, TensorFlow/PyTorch)\n• Strong SQL skills and experience with big data technologies\n• Master's degree in Computer Science, Statistics, or related field preferred\n• Published research or Kaggle competition experience is a plus\n\nBenefits:\n• PKR 250K–400K/month\n• Hybrid work model\n• Jazz employee benefits (free SIM, data, and calls)\n• Annual international conference sponsorship\n• Health and life insurance\n• Company car allowance for senior staff	active	Jazz Talent Acquisition	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
7	UI/UX Designer	Netsol Technologies	Lahore	100000	180000	Full-time	On-site	UI/UX Design	Mid	2	Bachelor	["Figma", "Adobe XD", "User Research", "Prototyping", "CSS"]	About the Role:\nNetsol Technologies is hiring a UI/UX Designer to create beautiful, intuitive interfaces for our financial technology products used by global leasing companies.\n\nResponsibilities:\n• Design user interfaces for web and mobile applications using Figma\n• Conduct user research, create personas, and build user journey maps\n• Develop wireframes, prototypes, and high-fidelity mockups\n• Maintain and evolve the company design system\n• Collaborate with developers to ensure pixel-perfect implementation\n• Run usability testing sessions and iterate based on feedback\n\nRequirements:\n• 2+ years of UI/UX design experience\n• Expert-level proficiency in Figma, Sketch, or Adobe XD\n• Strong portfolio demonstrating web and mobile design work\n• Understanding of accessibility standards (WCAG) and responsive design\n• Knowledge of HTML/CSS basics is a plus\n\nBenefits:\n• PKR 100K–180K/month\n• Hybrid work at Lahore office\n• Health insurance\n• Creative workspace with latest equipment\n• Professional development courses (Coursera, Udemy)\n• Bi-annual design team retreats	active	Netsol HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
10	Cloud Solutions Architect	Inbox Business Technologies	Islamabad	250000	450000	Full-time	Hybrid	Cloud & DevOps	Senior	5	Bachelor	["AWS", "Azure", "Cloud Architecture", "Microservices", "Security"]	About the Role:\nInbox Business Technologies is seeking a Cloud Solutions Architect to design enterprise cloud infrastructure for banks and large corporations across Pakistan.\n\nResponsibilities:\n• Design and implement cloud architecture solutions on AWS, Azure, and GCP\n• Lead migration projects from on-premises to cloud infrastructure\n• Create technical proposals and architecture diagrams for enterprise clients\n• Implement security, compliance, and disaster recovery strategies\n• Mentor engineering teams on cloud best practices\n• Manage relationships with cloud vendors and partners\n\nRequirements:\n• 5+ years of experience in cloud architecture and infrastructure\n• AWS Solutions Architect Professional or Azure Solutions Architect certification\n• Experience with multi-cloud and hybrid cloud environments\n• Strong knowledge of networking, security, and compliance frameworks\n• Excellent presentation and client-facing communication skills\n\nBenefits:\n• PKR 350K–500K/month\n• Remote-first with quarterly office meetups in Karachi\n• Premium health insurance for family\n• Company equity/stock options\n• Annual international training budget (up to USD 5,000)\n• Executive car allowance	active	Inbox BT Hiring	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N
16	Test QA Engineer	GetHired360	Islamabad	\N	\N	Full-time	On-site	\N	\N	\N	\N	[]		draft	\N	2026-03-20 20:29:05.604309	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	1	1	2026-03-20 20:29:05.604309	public	f	\N	\N	\N
17	Senior React Developer	GetHired360	Islamabad	\N	\N	Full-time	On-site	\N	\N	\N	Bachelor's Degree	["React", "TypeScript"]	We need a skilled developer	draft	\N	2026-03-20 20:59:36.096614	t	IT & Software	\N	1	2	5	\N	[]	[]	[]	Looking for a senior React developer	Build frontend features	\N	\N	\N	2026-12-31 00:00:00	\N	1	1	2026-03-20 20:59:36.096614	public	f	\N	\N	\N
18	Test Rich Text Job	GetHired360		\N	\N	Full-time	On-site	\N	\N	\N	\N	[]	<p>Description heading</p><ul><li><p>First bullet point</p></li><li><p>Second bullet point</p></li></ul><p></p>	draft	\N	2026-03-20 21:40:22.476058	f	\N	\N	1	\N	\N	\N	[]	[]	[]	<p><strong>This is a test overview</strong></p>	\N	\N	\N	<p><strong>Internal notes: confidential</strong></p>	\N	\N	1	1	2026-03-20 21:40:22.476058	public	f	\N	\N	\N
\.


--
-- Data for Name: saved_jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.saved_jobs (id, candidate_id, job_id, saved_at) FROM stdin;
\.


--
-- Data for Name: support_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.support_messages (id, candidate_id, sender_name, sender_email, subject, message, is_read, replied_at, created_at) FROM stdin;
\.


--
-- Name: activity_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.activity_logs_id_seq', 9, true);


--
-- Name: admin_users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_users_id_seq', 3, true);


--
-- Name: candidate_certifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_certifications_id_seq', 12, true);


--
-- Name: candidate_documents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_documents_id_seq', 1, false);


--
-- Name: candidate_education_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_education_id_seq', 10, true);


--
-- Name: candidate_experience_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_experience_id_seq', 10, true);


--
-- Name: candidate_job_preferences_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_job_preferences_id_seq', 4, true);


--
-- Name: candidate_privacy_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_privacy_settings_id_seq', 4, true);


--
-- Name: candidate_profile_insights_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_profile_insights_id_seq', 8, true);


--
-- Name: candidate_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_profiles_id_seq', 40, true);


--
-- Name: candidate_projects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_projects_id_seq', 11, true);


--
-- Name: candidate_security_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_security_settings_id_seq', 1, true);


--
-- Name: candidate_skills_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_skills_id_seq', 38, true);


--
-- Name: candidate_strengths_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_strengths_id_seq', 21, true);


--
-- Name: employer_requirements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employer_requirements_id_seq', 1, true);


--
-- Name: employers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employers_id_seq', 4, true);


--
-- Name: interview_evaluations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.interview_evaluations_id_seq', 3, true);


--
-- Name: job_applications_ext_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_applications_ext_id_seq', 1, false);


--
-- Name: job_applications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_applications_id_seq', 22, true);


--
-- Name: job_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_categories_id_seq', 1, false);


--
-- Name: job_pipeline_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_pipeline_id_seq', 1, false);


--
-- Name: job_skills_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_skills_id_seq', 1, false);


--
-- Name: master_skill_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.master_skill_categories_id_seq', 13, true);


--
-- Name: master_skill_subcategories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.master_skill_subcategories_id_seq', 44, true);


--
-- Name: master_skills_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.master_skills_id_seq', 340, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 4, true);


--
-- Name: published_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.published_jobs_id_seq', 18, true);


--
-- Name: saved_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.saved_jobs_id_seq', 1, false);


--
-- Name: support_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.support_messages_id_seq', 1, false);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: admin_users admin_users_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_email_unique UNIQUE (email);


--
-- Name: admin_users admin_users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_pkey PRIMARY KEY (id);


--
-- Name: candidate_certifications candidate_certifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_certifications
    ADD CONSTRAINT candidate_certifications_pkey PRIMARY KEY (id);


--
-- Name: candidate_documents candidate_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_documents
    ADD CONSTRAINT candidate_documents_pkey PRIMARY KEY (id);


--
-- Name: candidate_education candidate_education_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_education
    ADD CONSTRAINT candidate_education_pkey PRIMARY KEY (id);


--
-- Name: candidate_experience candidate_experience_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_experience
    ADD CONSTRAINT candidate_experience_pkey PRIMARY KEY (id);


--
-- Name: candidate_job_preferences candidate_job_preferences_candidate_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_job_preferences
    ADD CONSTRAINT candidate_job_preferences_candidate_id_unique UNIQUE (candidate_id);


--
-- Name: candidate_job_preferences candidate_job_preferences_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_job_preferences
    ADD CONSTRAINT candidate_job_preferences_pkey PRIMARY KEY (id);


--
-- Name: candidate_privacy_settings candidate_privacy_settings_candidate_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_privacy_settings
    ADD CONSTRAINT candidate_privacy_settings_candidate_id_unique UNIQUE (candidate_id);


--
-- Name: candidate_privacy_settings candidate_privacy_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_privacy_settings
    ADD CONSTRAINT candidate_privacy_settings_pkey PRIMARY KEY (id);


--
-- Name: candidate_profile_insights candidate_profile_insights_candidate_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_profile_insights
    ADD CONSTRAINT candidate_profile_insights_candidate_id_unique UNIQUE (candidate_id);


--
-- Name: candidate_profile_insights candidate_profile_insights_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_profile_insights
    ADD CONSTRAINT candidate_profile_insights_pkey PRIMARY KEY (id);


--
-- Name: candidate_profiles candidate_profiles_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_profiles
    ADD CONSTRAINT candidate_profiles_email_unique UNIQUE (email);


--
-- Name: candidate_profiles candidate_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_profiles
    ADD CONSTRAINT candidate_profiles_pkey PRIMARY KEY (id);


--
-- Name: candidate_projects candidate_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_projects
    ADD CONSTRAINT candidate_projects_pkey PRIMARY KEY (id);


--
-- Name: candidate_security_settings candidate_security_settings_candidate_id_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_security_settings
    ADD CONSTRAINT candidate_security_settings_candidate_id_unique UNIQUE (candidate_id);


--
-- Name: candidate_security_settings candidate_security_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_security_settings
    ADD CONSTRAINT candidate_security_settings_pkey PRIMARY KEY (id);


--
-- Name: candidate_skills candidate_skills_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_skills
    ADD CONSTRAINT candidate_skills_pkey PRIMARY KEY (id);


--
-- Name: candidate_strengths candidate_strengths_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_strengths
    ADD CONSTRAINT candidate_strengths_pkey PRIMARY KEY (id);


--
-- Name: employer_requirements employer_requirements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employer_requirements
    ADD CONSTRAINT employer_requirements_pkey PRIMARY KEY (id);


--
-- Name: employers employers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employers
    ADD CONSTRAINT employers_pkey PRIMARY KEY (id);


--
-- Name: interview_evaluations interview_evaluations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_evaluations
    ADD CONSTRAINT interview_evaluations_pkey PRIMARY KEY (id);


--
-- Name: job_applications_ext job_applications_ext_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_applications_ext
    ADD CONSTRAINT job_applications_ext_pkey PRIMARY KEY (id);


--
-- Name: job_applications job_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_applications
    ADD CONSTRAINT job_applications_pkey PRIMARY KEY (id);


--
-- Name: job_categories job_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_categories
    ADD CONSTRAINT job_categories_pkey PRIMARY KEY (id);


--
-- Name: job_pipeline job_pipeline_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_pipeline
    ADD CONSTRAINT job_pipeline_pkey PRIMARY KEY (id);


--
-- Name: job_skills job_skills_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_skills
    ADD CONSTRAINT job_skills_pkey PRIMARY KEY (id);


--
-- Name: master_skill_categories master_skill_categories_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skill_categories
    ADD CONSTRAINT master_skill_categories_name_unique UNIQUE (name);


--
-- Name: master_skill_categories master_skill_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skill_categories
    ADD CONSTRAINT master_skill_categories_pkey PRIMARY KEY (id);


--
-- Name: master_skill_subcategories master_skill_subcategories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skill_subcategories
    ADD CONSTRAINT master_skill_subcategories_pkey PRIMARY KEY (id);


--
-- Name: master_skills master_skills_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skills
    ADD CONSTRAINT master_skills_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: published_jobs published_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.published_jobs
    ADD CONSTRAINT published_jobs_pkey PRIMARY KEY (id);


--
-- Name: saved_jobs saved_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_pkey PRIMARY KEY (id);


--
-- Name: support_messages support_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_messages
    ADD CONSTRAINT support_messages_pkey PRIMARY KEY (id);


--
-- Name: candidate_certifications candidate_certifications_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_certifications
    ADD CONSTRAINT candidate_certifications_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_documents candidate_documents_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_documents
    ADD CONSTRAINT candidate_documents_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_education candidate_education_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_education
    ADD CONSTRAINT candidate_education_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_experience candidate_experience_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_experience
    ADD CONSTRAINT candidate_experience_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_job_preferences candidate_job_preferences_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_job_preferences
    ADD CONSTRAINT candidate_job_preferences_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_privacy_settings candidate_privacy_settings_candidate_id_candidate_profiles_id_f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_privacy_settings
    ADD CONSTRAINT candidate_privacy_settings_candidate_id_candidate_profiles_id_f FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_profile_insights candidate_profile_insights_candidate_id_candidate_profiles_id_f; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_profile_insights
    ADD CONSTRAINT candidate_profile_insights_candidate_id_candidate_profiles_id_f FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_projects candidate_projects_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_projects
    ADD CONSTRAINT candidate_projects_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_security_settings candidate_security_settings_candidate_id_candidate_profiles_id_; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_security_settings
    ADD CONSTRAINT candidate_security_settings_candidate_id_candidate_profiles_id_ FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_skills candidate_skills_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_skills
    ADD CONSTRAINT candidate_skills_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: candidate_skills candidate_skills_master_skill_id_master_skills_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_skills
    ADD CONSTRAINT candidate_skills_master_skill_id_master_skills_id_fk FOREIGN KEY (master_skill_id) REFERENCES public.master_skills(id);


--
-- Name: candidate_strengths candidate_strengths_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_strengths
    ADD CONSTRAINT candidate_strengths_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: employer_requirements employer_requirements_converted_job_id_published_jobs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employer_requirements
    ADD CONSTRAINT employer_requirements_converted_job_id_published_jobs_id_fk FOREIGN KEY (converted_job_id) REFERENCES public.published_jobs(id) ON DELETE SET NULL;


--
-- Name: employer_requirements employer_requirements_employer_id_employers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employer_requirements
    ADD CONSTRAINT employer_requirements_employer_id_employers_id_fk FOREIGN KEY (employer_id) REFERENCES public.employers(id) ON DELETE SET NULL;


--
-- Name: interview_evaluations interview_evaluations_application_id_job_applications_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_evaluations
    ADD CONSTRAINT interview_evaluations_application_id_job_applications_id_fk FOREIGN KEY (application_id) REFERENCES public.job_applications(id) ON DELETE SET NULL;


--
-- Name: interview_evaluations interview_evaluations_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_evaluations
    ADD CONSTRAINT interview_evaluations_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: interview_evaluations interview_evaluations_job_id_published_jobs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_evaluations
    ADD CONSTRAINT interview_evaluations_job_id_published_jobs_id_fk FOREIGN KEY (job_id) REFERENCES public.published_jobs(id) ON DELETE CASCADE;


--
-- Name: job_applications job_applications_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_applications
    ADD CONSTRAINT job_applications_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: job_applications_ext job_applications_ext_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_applications_ext
    ADD CONSTRAINT job_applications_ext_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: job_applications_ext job_applications_ext_job_id_published_jobs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_applications_ext
    ADD CONSTRAINT job_applications_ext_job_id_published_jobs_id_fk FOREIGN KEY (job_id) REFERENCES public.published_jobs(id) ON DELETE CASCADE;


--
-- Name: job_applications job_applications_job_id_published_jobs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_applications
    ADD CONSTRAINT job_applications_job_id_published_jobs_id_fk FOREIGN KEY (job_id) REFERENCES public.published_jobs(id) ON DELETE CASCADE;


--
-- Name: job_pipeline job_pipeline_application_id_job_applications_ext_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_pipeline
    ADD CONSTRAINT job_pipeline_application_id_job_applications_ext_id_fk FOREIGN KEY (application_id) REFERENCES public.job_applications_ext(id) ON DELETE CASCADE;


--
-- Name: job_pipeline job_pipeline_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_pipeline
    ADD CONSTRAINT job_pipeline_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: job_pipeline job_pipeline_job_id_published_jobs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_pipeline
    ADD CONSTRAINT job_pipeline_job_id_published_jobs_id_fk FOREIGN KEY (job_id) REFERENCES public.published_jobs(id) ON DELETE CASCADE;


--
-- Name: job_skills job_skills_job_id_published_jobs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_skills
    ADD CONSTRAINT job_skills_job_id_published_jobs_id_fk FOREIGN KEY (job_id) REFERENCES public.published_jobs(id) ON DELETE CASCADE;


--
-- Name: job_skills job_skills_skill_id_master_skills_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.job_skills
    ADD CONSTRAINT job_skills_skill_id_master_skills_id_fk FOREIGN KEY (skill_id) REFERENCES public.master_skills(id) ON DELETE CASCADE;


--
-- Name: master_skill_subcategories master_skill_subcategories_category_id_master_skill_categories_; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skill_subcategories
    ADD CONSTRAINT master_skill_subcategories_category_id_master_skill_categories_ FOREIGN KEY (category_id) REFERENCES public.master_skill_categories(id) ON DELETE CASCADE;


--
-- Name: master_skills master_skills_category_id_master_skill_categories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skills
    ADD CONSTRAINT master_skills_category_id_master_skill_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.master_skill_categories(id) ON DELETE CASCADE;


--
-- Name: master_skills master_skills_subcategory_id_master_skill_subcategories_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.master_skills
    ADD CONSTRAINT master_skills_subcategory_id_master_skill_subcategories_id_fk FOREIGN KEY (subcategory_id) REFERENCES public.master_skill_subcategories(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: saved_jobs saved_jobs_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: saved_jobs saved_jobs_job_id_published_jobs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_jobs
    ADD CONSTRAINT saved_jobs_job_id_published_jobs_id_fk FOREIGN KEY (job_id) REFERENCES public.published_jobs(id) ON DELETE CASCADE;


--
-- Name: support_messages support_messages_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_messages
    ADD CONSTRAINT support_messages_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id);


--
-- PostgreSQL database dump complete
--

\unrestrict UclOPEot2FSsvXLyYZac022h9NjCnEu6UhqOGVZ2pHsZRveRANzaI9hv50hl9tW

