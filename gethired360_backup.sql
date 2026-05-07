--
-- PostgreSQL database dump
--

\restrict lmXtXlc4bqwoN55xImvH6TpHfyW9d85bj4GaRLOj8oOUsbQ0t2tDNkjEJdaa3TM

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
    entity_type character varying(100) NOT NULL,
    entity_id integer NOT NULL,
    action character varying(100) NOT NULL,
    description text NOT NULL,
    performed_by integer,
    performed_by_name character varying(255),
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
-- Name: admin_password_reset_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_password_reset_tokens (
    id integer NOT NULL,
    admin_user_id integer NOT NULL,
    token character varying(128) NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    used_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.admin_password_reset_tokens OWNER TO postgres;

--
-- Name: admin_password_reset_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admin_password_reset_tokens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admin_password_reset_tokens_id_seq OWNER TO postgres;

--
-- Name: admin_password_reset_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admin_password_reset_tokens_id_seq OWNED BY public.admin_password_reset_tokens.id;


--
-- Name: admin_users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_users (
    id integer NOT NULL,
    full_name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(50) DEFAULT 'recruiter'::character varying NOT NULL,
    phone character varying(50),
    avatar text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    role_id integer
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
-- Name: candidate_call_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_call_logs (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    call_date timestamp without time zone DEFAULT now() NOT NULL,
    duration character varying(50),
    outcome character varying(100),
    notes text,
    next_call_date timestamp without time zone,
    next_call_notes text,
    called_by character varying(255),
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_call_logs OWNER TO postgres;

--
-- Name: candidate_call_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_call_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_call_logs_id_seq OWNER TO postgres;

--
-- Name: candidate_call_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_call_logs_id_seq OWNED BY public.candidate_call_logs.id;


--
-- Name: candidate_certifications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_certifications (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    certification_title character varying(500) NOT NULL,
    issuing_organization character varying(500) NOT NULL,
    issue_date character varying(50) NOT NULL,
    expiry_date character varying(50),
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
    file_name character varying(500) NOT NULL,
    file_type character varying(50) NOT NULL,
    file_size integer,
    file_url text NOT NULL,
    document_type character varying(50) DEFAULT 'resume'::character varying NOT NULL,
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
    degree_level character varying(100) NOT NULL,
    degree_title character varying(255) NOT NULL,
    major_subjects character varying(500) NOT NULL,
    institute character varying(500) NOT NULL,
    start_year character varying(10),
    completion_year character varying(10),
    currently_studying boolean DEFAULT false NOT NULL,
    percentage character varying(20),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    other_degree_level character varying(255)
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
    job_title character varying(255) NOT NULL,
    company_name character varying(255) NOT NULL,
    employment_type character varying(50) NOT NULL,
    industry character varying(255),
    location character varying(255),
    start_date character varying(50),
    end_date character varying(50),
    currently_working boolean DEFAULT false NOT NULL,
    key_responsibilities text,
    achievements text,
    last_drawn_salary character varying(50),
    notice_period character varying(50),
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
    expected_salary character varying(50),
    willing_to_relocate boolean DEFAULT false NOT NULL,
    available_to_join character varying(100),
    preferred_shift_timing character varying(100),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    current_salary character varying(50),
    availability character varying(100),
    other_job_type character varying(255),
    other_work_mode character varying(255),
    other_shift_timing character varying(255),
    other_industry character varying(255),
    other_location character varying(255)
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
-- Name: candidate_password_reset_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_password_reset_tokens (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    token character varying(128) NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    used_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.candidate_password_reset_tokens OWNER TO postgres;

--
-- Name: candidate_password_reset_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.candidate_password_reset_tokens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.candidate_password_reset_tokens_id_seq OWNER TO postgres;

--
-- Name: candidate_password_reset_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.candidate_password_reset_tokens_id_seq OWNED BY public.candidate_password_reset_tokens.id;


--
-- Name: candidate_privacy_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.candidate_privacy_settings (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    profile_visibility character varying(50) DEFAULT 'public'::character varying NOT NULL,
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
    full_name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(50) NOT NULL,
    cnic character varying(50),
    date_of_birth character varying(50),
    gender character varying(20),
    city character varying(100),
    current_address text,
    social_profile character varying(500),
    portfolio_website character varying(500),
    professional_summary text,
    professional_overview text,
    profile_photo_url text,
    email_verified boolean DEFAULT false NOT NULL,
    phone_verified boolean DEFAULT false NOT NULL,
    profile_status character varying(50) DEFAULT 'draft'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    password_hash character varying(255),
    country character varying(100),
    state character varying(100),
    area character varying(255),
    current_stage character varying(50) DEFAULT 'applied'::character varying NOT NULL,
    skill_based text,
    admin_notes text,
    admin_areas_of_strength text,
    admin_areas_of_improvement text,
    blacklist_reason text,
    blacklisted_at timestamp without time zone,
    blacklisted_by character varying(255)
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
    project_title character varying(500) NOT NULL,
    project_type character varying(100) NOT NULL,
    description text NOT NULL,
    tools_technologies text NOT NULL,
    role_in_project character varying(255) NOT NULL,
    project_link character varying(500),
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
    skill_name character varying(255) NOT NULL,
    skill_category character varying(255) NOT NULL,
    proficiency_level character varying(50) NOT NULL,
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
    type character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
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
-- Name: channel_accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.channel_accounts (
    id integer NOT NULL,
    channel character varying(32) NOT NULL,
    display_name character varying(255) NOT NULL,
    is_enabled boolean DEFAULT false NOT NULL,
    config jsonb DEFAULT '{}'::jsonb NOT NULL,
    webhook_verify_token character varying(128),
    last_verified_at timestamp without time zone,
    last_error text,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.channel_accounts OWNER TO postgres;

--
-- Name: channel_accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.channel_accounts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.channel_accounts_id_seq OWNER TO postgres;

--
-- Name: channel_accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.channel_accounts_id_seq OWNED BY public.channel_accounts.id;


--
-- Name: chat_messages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.chat_messages (
    id integer NOT NULL,
    conversation_id integer NOT NULL,
    channel character varying(32) NOT NULL,
    direction character varying(8) NOT NULL,
    external_message_id character varying(255),
    text text,
    media_url text,
    media_type character varying(64),
    payload jsonb DEFAULT '{}'::jsonb NOT NULL,
    status character varying(32) DEFAULT 'delivered'::character varying NOT NULL,
    error_message text,
    sent_by_admin_id integer,
    sent_by_admin_name character varying(255),
    occurred_at timestamp without time zone DEFAULT now() NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.chat_messages OWNER TO postgres;

--
-- Name: chat_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.chat_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.chat_messages_id_seq OWNER TO postgres;

--
-- Name: chat_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.chat_messages_id_seq OWNED BY public.chat_messages.id;


--
-- Name: cms_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cms_settings (
    id integer NOT NULL,
    key character varying(255) NOT NULL,
    value text,
    label character varying(255),
    section character varying(100),
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.cms_settings OWNER TO postgres;

--
-- Name: cms_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cms_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cms_settings_id_seq OWNER TO postgres;

--
-- Name: cms_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cms_settings_id_seq OWNED BY public.cms_settings.id;


--
-- Name: conversations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.conversations (
    id integer NOT NULL,
    channel_account_id integer NOT NULL,
    channel character varying(32) NOT NULL,
    external_user_id character varying(255) NOT NULL,
    external_user_name character varying(255),
    external_user_phone character varying(64),
    external_user_email character varying(255),
    external_user_avatar text,
    last_message_text text,
    last_message_at timestamp without time zone,
    last_inbound_at timestamp without time zone,
    unread_count integer DEFAULT 0 NOT NULL,
    status character varying(32) DEFAULT 'open'::character varying NOT NULL,
    assigned_to integer,
    lead_id integer,
    metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.conversations OWNER TO postgres;

--
-- Name: conversations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.conversations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.conversations_id_seq OWNER TO postgres;

--
-- Name: conversations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.conversations_id_seq OWNED BY public.conversations.id;


--
-- Name: email_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.email_settings (
    id integer NOT NULL,
    key character varying(255) NOT NULL,
    value text NOT NULL,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.email_settings OWNER TO postgres;

--
-- Name: email_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.email_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.email_settings_id_seq OWNER TO postgres;

--
-- Name: email_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.email_settings_id_seq OWNED BY public.email_settings.id;


--
-- Name: employer_password_reset_tokens; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employer_password_reset_tokens (
    id integer NOT NULL,
    employer_id integer NOT NULL,
    token character varying(128) NOT NULL,
    expires_at timestamp without time zone NOT NULL,
    used_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.employer_password_reset_tokens OWNER TO postgres;

--
-- Name: employer_password_reset_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.employer_password_reset_tokens_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.employer_password_reset_tokens_id_seq OWNER TO postgres;

--
-- Name: employer_password_reset_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.employer_password_reset_tokens_id_seq OWNED BY public.employer_password_reset_tokens.id;


--
-- Name: employer_requirements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.employer_requirements (
    id integer NOT NULL,
    employer_id integer,
    company_name character varying(255) NOT NULL,
    contact_person character varying(255),
    contact_email character varying(255),
    contact_phone character varying(50),
    job_title character varying(500) NOT NULL,
    department character varying(255),
    job_category character varying(255),
    job_subcategory character varying(255),
    number_of_positions integer DEFAULT 1 NOT NULL,
    job_type character varying(50) DEFAULT 'Full-time'::character varying NOT NULL,
    work_mode character varying(50) DEFAULT 'On-site'::character varying NOT NULL,
    location character varying(255),
    experience_min integer,
    experience_max integer,
    required_education character varying(255),
    required_degree character varying(255),
    required_skills jsonb DEFAULT '[]'::jsonb NOT NULL,
    skill_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    preferred_certifications jsonb DEFAULT '[]'::jsonb NOT NULL,
    salary_min integer,
    salary_max integer,
    salary_negotiable boolean DEFAULT false NOT NULL,
    joining_date character varying(50),
    job_description text,
    responsibilities text,
    additional_requirements text,
    benefits text,
    status character varying(50) DEFAULT 'submitted'::character varying NOT NULL,
    priority character varying(50) DEFAULT 'normal'::character varying NOT NULL,
    converted_job_id integer,
    admin_notes text,
    submitted_by character varying(255),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    terms_and_conditions text,
    proposed_charges numeric(12,2),
    charges_type character varying(50) DEFAULT 'per_hire'::character varying,
    charges_notes text,
    payment_status character varying(50) DEFAULT 'unpaid'::character varying NOT NULL,
    payments jsonb DEFAULT '[]'::jsonb NOT NULL,
    selected_package character varying(100),
    company_address text,
    job_stage character varying(50) DEFAULT 'requirement'::character varying NOT NULL,
    lead_id integer,
    document_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    assigned_admin_user_id integer,
    terms_conditions_ids jsonb DEFAULT '[]'::jsonb NOT NULL,
    agreed_payment_note text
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
    employer_name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(50),
    designation character varying(255),
    company_name character varying(255) NOT NULL,
    industry character varying(255),
    company_size character varying(50),
    website character varying(500),
    location character varying(255),
    about_company text,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    password_hash character varying(255),
    email_verified boolean DEFAULT false NOT NULL,
    phone_verified boolean DEFAULT false NOT NULL,
    employer_status character varying(50) DEFAULT 'Lead'::character varying NOT NULL,
    services_received integer DEFAULT 0 NOT NULL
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
    interview_date character varying(50) NOT NULL,
    interview_round integer DEFAULT 1 NOT NULL,
    interview_type character varying(50) DEFAULT 'physical'::character varying NOT NULL,
    interviewer_name character varying(255) NOT NULL,
    general_notes text,
    profile_insights jsonb DEFAULT '{}'::jsonb NOT NULL,
    skills_evaluation jsonb DEFAULT '[]'::jsonb NOT NULL,
    other_evaluation jsonb DEFAULT '[]'::jsonb NOT NULL,
    red_flags jsonb DEFAULT '[]'::jsonb NOT NULL,
    red_flag_other text,
    overall_rating character varying(50),
    final_decision character varying(50),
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
-- Name: interview_schedules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.interview_schedules (
    id integer NOT NULL,
    job_id integer NOT NULL,
    candidate_id integer NOT NULL,
    application_id integer,
    interview_date character varying(20),
    interview_time character varying(20),
    interview_link text,
    status character varying(50) DEFAULT 'scheduled'::character varying NOT NULL,
    interviewer_id integer,
    interviewer_name character varying(255),
    notes text,
    last_email_sent_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    round_number integer DEFAULT 1 NOT NULL,
    round_label character varying(100)
);


ALTER TABLE public.interview_schedules OWNER TO postgres;

--
-- Name: interview_schedules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.interview_schedules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.interview_schedules_id_seq OWNER TO postgres;

--
-- Name: interview_schedules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.interview_schedules_id_seq OWNED BY public.interview_schedules.id;


--
-- Name: job_applications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.job_applications (
    id integer NOT NULL,
    candidate_id integer NOT NULL,
    job_id integer NOT NULL,
    status character varying(50) DEFAULT 'pending'::character varying NOT NULL,
    cover_letter text,
    applied_at timestamp without time zone DEFAULT now() NOT NULL,
    interview_date character varying(50),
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
    status character varying(50) DEFAULT 'pending'::character varying NOT NULL,
    pipeline_stage character varying(50) DEFAULT 'applied'::character varying NOT NULL,
    match_score integer,
    screening_score integer,
    screening_insights jsonb,
    cover_letter text,
    source character varying(50) DEFAULT 'direct'::character varying,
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
    name character varying(255) NOT NULL,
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
    stage character varying(50) DEFAULT 'applied'::character varying NOT NULL,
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
    skill_name character varying(255) NOT NULL,
    category_name character varying(255),
    subcategory_name character varying(255),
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
-- Name: lead_call_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_call_logs (
    id integer NOT NULL,
    lead_id integer NOT NULL,
    call_date timestamp without time zone DEFAULT now() NOT NULL,
    duration character varying(50),
    contact_person character varying(255),
    outcome character varying(100),
    notes text,
    next_call_date timestamp without time zone,
    next_call_notes text,
    called_by character varying(255),
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.lead_call_logs OWNER TO postgres;

--
-- Name: lead_call_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lead_call_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lead_call_logs_id_seq OWNER TO postgres;

--
-- Name: lead_call_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lead_call_logs_id_seq OWNED BY public.lead_call_logs.id;


--
-- Name: lead_requirements; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_requirements (
    id integer NOT NULL,
    lead_id integer NOT NULL,
    sr_no integer NOT NULL,
    required_staff character varying(255),
    number_of_staff integer,
    urgency character varying(50),
    type_of_job character varying(100),
    location character varying(255),
    package_preferences text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.lead_requirements OWNER TO postgres;

--
-- Name: lead_requirements_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lead_requirements_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lead_requirements_id_seq OWNER TO postgres;

--
-- Name: lead_requirements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lead_requirements_id_seq OWNED BY public.lead_requirements.id;


--
-- Name: lead_responsible_persons; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.lead_responsible_persons (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.lead_responsible_persons OWNER TO postgres;

--
-- Name: lead_responsible_persons_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.lead_responsible_persons_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lead_responsible_persons_id_seq OWNER TO postgres;

--
-- Name: lead_responsible_persons_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.lead_responsible_persons_id_seq OWNED BY public.lead_responsible_persons.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leads (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    company_name character varying(255),
    city character varying(255),
    phone character varying(50) NOT NULL,
    email character varying(255),
    status character varying(50) DEFAULT 'New'::character varying NOT NULL,
    source character varying(100),
    note text,
    required_staff character varying(255),
    number_of_staff integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    responsible_person character varying(255),
    initial_requirements text,
    is_irrelevant boolean DEFAULT false NOT NULL,
    assigned_admin_user_id integer,
    assigned_at timestamp without time zone,
    company_address text
);


ALTER TABLE public.leads OWNER TO postgres;

--
-- Name: leads_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leads_id_seq OWNER TO postgres;

--
-- Name: leads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leads_id_seq OWNED BY public.leads.id;


--
-- Name: master_skill_categories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.master_skill_categories (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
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
    name character varying(255) NOT NULL,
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
    name character varying(255) NOT NULL,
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
    type character varying(50) DEFAULT 'info'::character varying NOT NULL,
    title character varying(500) NOT NULL,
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
-- Name: policy_documents; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.policy_documents (
    id integer NOT NULL,
    title character varying(500) NOT NULL,
    content text NOT NULL,
    category character varying(100) DEFAULT 'general'::character varying,
    is_active boolean DEFAULT true NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.policy_documents OWNER TO postgres;

--
-- Name: policy_documents_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.policy_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.policy_documents_id_seq OWNER TO postgres;

--
-- Name: policy_documents_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.policy_documents_id_seq OWNED BY public.policy_documents.id;


--
-- Name: proposal_comments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.proposal_comments (
    id integer NOT NULL,
    requirement_id integer NOT NULL,
    name character varying(255) NOT NULL,
    comment text NOT NULL,
    status character varying(50) DEFAULT 'approved'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.proposal_comments OWNER TO postgres;

--
-- Name: proposal_comments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.proposal_comments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.proposal_comments_id_seq OWNER TO postgres;

--
-- Name: proposal_comments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.proposal_comments_id_seq OWNED BY public.proposal_comments.id;


--
-- Name: published_jobs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.published_jobs (
    id integer NOT NULL,
    title character varying(500) NOT NULL,
    company character varying(255) NOT NULL,
    location character varying(255) NOT NULL,
    salary_min integer,
    salary_max integer,
    job_type character varying(50) DEFAULT 'Full-time'::character varying NOT NULL,
    work_mode character varying(50) DEFAULT 'On-site'::character varying NOT NULL,
    industry character varying(255),
    experience_level character varying(50),
    required_experience_years integer,
    required_education character varying(255),
    required_skills jsonb DEFAULT '[]'::jsonb NOT NULL,
    description text NOT NULL,
    status character varying(50) DEFAULT 'draft'::character varying NOT NULL,
    posted_by character varying(255),
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    salary_negotiable boolean DEFAULT false NOT NULL,
    job_category character varying(255),
    job_subcategory character varying(255),
    number_of_positions integer DEFAULT 1 NOT NULL,
    experience_min integer,
    experience_max integer,
    required_degree character varying(255),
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
    visibility character varying(50) DEFAULT 'public'::character varying NOT NULL,
    auto_close_on_deadline boolean DEFAULT false NOT NULL,
    employer_id integer,
    department character varying(255),
    joining_date timestamp without time zone,
    slug character varying(300)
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
-- Name: roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.roles (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    permissions jsonb DEFAULT '{}'::jsonb NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.roles OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.roles_id_seq OWNER TO postgres;

--
-- Name: roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;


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
    sender_name character varying(255) NOT NULL,
    sender_email character varying(255) NOT NULL,
    subject character varying(500) NOT NULL,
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
-- Name: terms_conditions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.terms_conditions (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    content text NOT NULL,
    is_active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.terms_conditions OWNER TO postgres;

--
-- Name: terms_conditions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.terms_conditions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.terms_conditions_id_seq OWNER TO postgres;

--
-- Name: terms_conditions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.terms_conditions_id_seq OWNED BY public.terms_conditions.id;


--
-- Name: activity_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs ALTER COLUMN id SET DEFAULT nextval('public.activity_logs_id_seq'::regclass);


--
-- Name: admin_password_reset_tokens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_password_reset_tokens ALTER COLUMN id SET DEFAULT nextval('public.admin_password_reset_tokens_id_seq'::regclass);


--
-- Name: admin_users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users ALTER COLUMN id SET DEFAULT nextval('public.admin_users_id_seq'::regclass);


--
-- Name: candidate_call_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_call_logs ALTER COLUMN id SET DEFAULT nextval('public.candidate_call_logs_id_seq'::regclass);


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
-- Name: candidate_password_reset_tokens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_password_reset_tokens ALTER COLUMN id SET DEFAULT nextval('public.candidate_password_reset_tokens_id_seq'::regclass);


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
-- Name: channel_accounts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.channel_accounts ALTER COLUMN id SET DEFAULT nextval('public.channel_accounts_id_seq'::regclass);


--
-- Name: chat_messages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_messages ALTER COLUMN id SET DEFAULT nextval('public.chat_messages_id_seq'::regclass);


--
-- Name: cms_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_settings ALTER COLUMN id SET DEFAULT nextval('public.cms_settings_id_seq'::regclass);


--
-- Name: conversations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations ALTER COLUMN id SET DEFAULT nextval('public.conversations_id_seq'::regclass);


--
-- Name: email_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_settings ALTER COLUMN id SET DEFAULT nextval('public.email_settings_id_seq'::regclass);


--
-- Name: employer_password_reset_tokens id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employer_password_reset_tokens ALTER COLUMN id SET DEFAULT nextval('public.employer_password_reset_tokens_id_seq'::regclass);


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
-- Name: interview_schedules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_schedules ALTER COLUMN id SET DEFAULT nextval('public.interview_schedules_id_seq'::regclass);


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
-- Name: lead_call_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_call_logs ALTER COLUMN id SET DEFAULT nextval('public.lead_call_logs_id_seq'::regclass);


--
-- Name: lead_requirements id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_requirements ALTER COLUMN id SET DEFAULT nextval('public.lead_requirements_id_seq'::regclass);


--
-- Name: lead_responsible_persons id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_responsible_persons ALTER COLUMN id SET DEFAULT nextval('public.lead_responsible_persons_id_seq'::regclass);


--
-- Name: leads id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads ALTER COLUMN id SET DEFAULT nextval('public.leads_id_seq'::regclass);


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
-- Name: policy_documents id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.policy_documents ALTER COLUMN id SET DEFAULT nextval('public.policy_documents_id_seq'::regclass);


--
-- Name: proposal_comments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_comments ALTER COLUMN id SET DEFAULT nextval('public.proposal_comments_id_seq'::regclass);


--
-- Name: published_jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.published_jobs ALTER COLUMN id SET DEFAULT nextval('public.published_jobs_id_seq'::regclass);


--
-- Name: roles id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);


--
-- Name: saved_jobs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.saved_jobs ALTER COLUMN id SET DEFAULT nextval('public.saved_jobs_id_seq'::regclass);


--
-- Name: support_messages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.support_messages ALTER COLUMN id SET DEFAULT nextval('public.support_messages_id_seq'::regclass);


--
-- Name: terms_conditions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terms_conditions ALTER COLUMN id SET DEFAULT nextval('public.terms_conditions_id_seq'::regclass);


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
10	job	19	created	Job "Test Job" created	\N	\N	\N	2026-03-27 18:17:00.041098
11	job	20	created	Job "Test With Skills" created	\N	\N	\N	2026-03-27 18:20:28.346664
12	job	19	deleted	Job #19 deleted	\N	\N	\N	2026-03-27 18:20:35.012714
13	job	20	deleted	Job #20 deleted	\N	\N	\N	2026-03-27 18:20:35.049724
14	application	21	status_changed	Application #21 status changed to shortlisted	\N	\N	\N	2026-03-27 18:26:17.412962
15	application	21	status_changed	Application #21 status changed to applied	\N	\N	\N	2026-03-27 18:26:38.209552
16	application	22	status_changed	Application #22 status changed to screening	\N	\N	\N	2026-03-27 18:28:07.555265
17	job	1	updated	Job "Senior Full-Stack Developer" updated	\N	\N	\N	2026-03-27 18:31:02.603303
18	job	1	updated	Job "Senior Full-Stack Developer" section "settings" updated	\N	\N	\N	2026-03-27 18:31:02.656549
19	job	1	updated	Job "Senior Full-Stack Developer" section "settings" updated	\N	\N	\N	2026-03-27 18:31:02.709388
20	job	18	updated	Job "Test Rich Text Job" updated	1	\N	\N	2026-03-27 18:35:24.168143
21	job	18	status_changed	Job "Test Rich Text Job" status changed to open	\N	\N	\N	2026-03-27 18:35:31.370682
22	evaluation	4	created	Interview evaluation created for candidate 40 - Round 3	\N	Test Interviewer	\N	2026-03-28 14:15:37.312277
23	evaluation	5	created	Interview evaluation created for candidate 1 - Round 1	\N	Admin User	\N	2026-03-28 14:55:43.460266
24	evaluation	6	created	Interview evaluation created for candidate 1 - Round 1	\N	Admin	\N	2026-03-28 14:55:57.113288
25	evaluation	7	created	Interview evaluation created for candidate 40 - Round 4	\N	Test Evaluator	\N	2026-03-28 14:57:57.353938
26	evaluation	8	created	Interview evaluation created for candidate 1 - Round 1	\N	Test Admin	\N	2026-03-30 06:30:44.461708
27	evaluation	9	created	Interview evaluation created for candidate 40 - Round 5	\N	Admin Interviewer	\N	2026-03-30 08:47:10.643688
28	employer	14	password_changed	Password changed for employer "Amna Shah"	1	\N	\N	2026-03-30 10:19:58.882298
29	employer	14	password_changed	Password changed for employer "Amna Shah"	1	\N	\N	2026-03-30 10:21:08.348416
30	candidate	52	password_changed	Password changed for candidate "Kamran Javed"	1	\N	\N	2026-03-30 10:21:08.626468
31	admin_user	1	password_reset_requested	Password reset requested for admin@gethired360.com	\N	\N	\N	2026-04-19 09:25:17.994664
32	admin_user	1	password_reset_requested	Password reset requested for admin@gethired360.com	\N	\N	\N	2026-04-19 09:26:18.275394
33	admin_user	1	password_reset_requested	Password reset requested for admin@gethired360.com	\N	\N	\N	2026-04-19 09:33:44.548761
34	admin_user	1	password_reset_completed	Password reset completed via email link	\N	\N	\N	2026-04-19 09:34:39.117119
35	candidate	1	profile_status_updated	Profile blacklisted — reason: Fake CV during interview	\N	\N	\N	2026-04-20 13:25:02.949069
36	candidate	1	profile_status_updated	Profile status changed to new	\N	\N	\N	2026-04-20 13:25:03.126121
37	candidate	52	profile_status_updated	Profile blacklisted — reason: Failed background verification	\N	\N	\N	2026-04-20 13:27:19.023435
38	candidate	52	blacklist_reason_updated	Blacklist reason updated: Failed background verification - updated	\N	\N	\N	2026-04-20 13:27:34.214892
39	candidate	52	profile_status_updated	Profile status changed to reviewed	\N	\N	\N	2026-04-20 13:27:41.011519
40	candidate	52	profile_status_updated	Profile blacklisted — reason: Failed background verification	\N	\N	\N	2026-04-20 13:28:38.386787
41	candidate	52	profile_status_updated	Profile status changed to new	\N	\N	\N	2026-04-20 13:29:11.666063
42	requirement	9	created	Job requirement "E2E Convert Test Engineer" created for E2EApi Co	\N	\N	\N	2026-05-01 17:51:39.913762
43	requirement	9	converted	Requirement "E2E Convert Test Engineer" converted to Job #32	\N	Admin User	\N	2026-05-01 17:51:40.038119
44	job	32	deleted	Job #32 deleted	\N	\N	\N	2026-05-01 17:51:40.383246
45	requirement	10	created	Job requirement "E2E Retainer Job" created for RetainerCo	\N	\N	\N	2026-05-01 17:56:28.371182
46	requirement	10	converted	Requirement "E2E Retainer Job" converted to Job #33	\N	Admin User	\N	2026-05-01 17:56:28.45355
47	requirement	11	created	Job requirement "E2E Fixed Job" created for FixedCo	\N	\N	\N	2026-05-01 17:56:28.685529
48	requirement	11	converted	Requirement "E2E Fixed Job" converted to Job #34	\N	Admin User	\N	2026-05-01 17:56:28.754885
49	job	33	deleted	Job #33 deleted	\N	\N	\N	2026-05-01 17:56:28.921988
50	job	34	deleted	Job #34 deleted	\N	\N	\N	2026-05-01 17:56:28.961851
51	requirement	12	created	Job requirement "Test Job TC" created for BuildPro Construction	1	Admin User	\N	2026-05-02 20:23:17.746461
\.


--
-- Data for Name: admin_password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_password_reset_tokens (id, admin_user_id, token, expires_at, used_at, created_at) FROM stdin;
1	1	74f83244af4b8c67ff32d5a8c73da37a56f949d9c46276257facf151a900baaf1468316db2a146d90f58bead5101a72d36e4a9d75f66235de778e4a09313be2e	2026-04-19 10:25:17.955	\N	2026-04-19 09:25:17.956906
2	1	c9a3abb31f3fc9e8c76e6b77bf00c7cbea1eaf17fe032c61cd95720d852094aea1c519557b070de444052fc44a6f2e7f58bec1ad3b13fc941e3e5ef6cd01a0c7	2026-04-19 10:26:18.269	\N	2026-04-19 09:26:18.270795
3	1	3f654a2d4579b4378cb3a0b3d5e9fa0d7fcdcf18e6f5c1d74045ef5a0a6596dfc4dcb66d8a9740f47d390305e6926629f577acf0f1ba0b71bb8621d7c3495bcb	2026-04-19 10:33:44.509	2026-04-19 09:34:39.112	2026-04-19 09:33:44.510999
\.


--
-- Data for Name: admin_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_users (id, full_name, email, password_hash, role, phone, avatar, is_active, created_at, updated_at, role_id) FROM stdin;
2	Zain Ahmed	zain@gethired360.com	$2b$10$GZcVJe/S5waUyTT54.9WGeeGdWZlKLSXL.tokVYHEG6Mgh2CYkm5m	recruiter	\N	\N	t	2026-03-20 20:18:34.571426	2026-03-20 20:18:34.571426	\N
3	Hira Khan	hira@gethired360.com	$2b$10$GZcVJe/S5waUyTT54.9WGeeGdWZlKLSXL.tokVYHEG6Mgh2CYkm5m	recruiter	\N	\N	t	2026-03-20 20:18:34.571426	2026-03-20 20:18:34.571426	\N
1	Admin User	admin@gethired360.com	$2b$10$4EMpRL4gYnciaTA1pjMgzu1CxC2A5jsHzVY/nxfq3Okhw7IiVHvQK	superadmin	\N	\N	t	2026-03-20 20:18:34.571426	2026-04-19 09:34:39.107	\N
16	Test Restricted	r.test@gethired360.com	$2b$10$DZ2nUPshbs8ufPgNBF0BoejiuZXPo7ndg3bTjrrUEtpRdJFJonhcK	recruiter	\N	\N	t	2026-05-02 09:12:22.060885	2026-05-02 09:12:22.060885	2
\.


--
-- Data for Name: candidate_call_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_call_logs (id, candidate_id, call_date, duration, outcome, notes, next_call_date, next_call_notes, called_by, created_at) FROM stdin;
1	52	2026-05-02 12:00:00	\N	answered	Test call - checking in about application	\N	\N	Admin User	2026-05-02 20:35:39.246768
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
13	41	AWS Certified Solutions Architect	Amazon Web Services	2023-06	\N	2026-03-28 15:21:45.242503
14	42	AWS Certified DevOps Engineer - Professional	Amazon Web Services	2022-01	\N	2026-03-28 15:21:45.289825
15	42	Certified Kubernetes Administrator (CKA)	CNCF	2021-09	\N	2026-03-28 15:21:45.292183
16	44	Project Management Professional (PMP)	PMI	2019-02	\N	2026-03-28 15:21:45.372649
17	44	Certified Scrum Master (CSM)	Scrum Alliance	2017-10	\N	2026-03-28 15:21:45.375068
18	46	Google Professional Machine Learning Engineer	Google Cloud	2022-04	\N	2026-03-28 15:21:45.453892
19	46	Deep Learning Specialization	Coursera (Andrew Ng)	2020-01	\N	2026-03-28 15:21:45.456683
20	48	ACCA (Fellow Member)	ACCA Global	2015-12	\N	2026-03-28 15:21:45.540038
21	48	SAP FICO Consultant Certification	SAP	2018-06	\N	2026-03-28 15:21:45.542609
22	49	ISTQB Certified Tester - Foundation Level	ISTQB	2018-03	\N	2026-03-28 15:21:45.580752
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
2	1	Intermediate	FSc Pre-Engineering	Mathematics, Physics, Computer Science	Superior College Karachi	2011	2013	f	85%	2026-03-19 06:10:56.644957	\N
3	1	Bachelor	BS Computer Science	Software Engineering	FAST University	2019	2023	f	85%	2026-03-19 06:37:55.701376	\N
7	4	Certification	AWS Solutions Architect Associate	Cloud Architecture, AWS Services	Amazon Web Services	2022	2022	f	Passed	2026-03-19 10:44:03.919145	\N
10	1	Other	Test	Test	Test	\N	\N	f	\N	2026-03-19 19:01:35.231536	Custom Qual
1	1	Bachelor	BS Computer Science	Software Engineering, Algorithms, Database Systems	FAST National University	2013	2017	f	93%	2026-03-19 06:10:56.644957	\N
4	3	Bachelor	BFA in Visual Communication Design	Graphic Design, Typography, UX Design	National College of Arts, Lahore	2014	2018	f	93%	2026-03-19 10:42:59.17949	\N
5	3	Master	MS in Human-Computer Interaction	UX Research, Interaction Design, Cognitive Psychology	LUMS, Lahore	2019	2021	f	96%	2026-03-19 10:42:59.17949	\N
6	4	Bachelor	BS in Computer Science	Software Engineering, Data Structures, Algorithms, Database Systems	FAST-NUCES, Lahore	2012	2016	f	88%	2026-03-19 10:44:03.919145	\N
8	5	Bachelor	BBA in Finance	Financial Management, Business Analytics, Accounting	IBA Karachi	2015	2019	f	90%	2026-03-19 10:45:11.545985	\N
9	5	Master	MBA in Business Analytics	Data Analytics, Strategic Management, Digital Transformation	IBA Karachi	2021	2023	f	94%	2026-03-19 10:45:11.545985	\N
11	41	Master's	MS Computer Science	Software Engineering, AI	COMSATS University Islamabad	2018	2020	f	88%	2026-03-28 15:21:45.215373	\N
12	41	Bachelor's	BS Computer Science	Programming, Data Structures, Databases	FAST-NUCES Islamabad	2014	2018	f	82%	2026-03-28 15:21:45.219032	\N
13	42	Bachelor's	BS Information Technology	Networking, Cloud Computing	University of Engineering & Technology Lahore	2011	2015	f	78%	2026-03-28 15:21:45.265105	\N
14	43	Bachelor's	BFA Visual Communication	Graphic Design, Typography, Digital Media	Indus Valley School of Art & Architecture	2016	2020	f	85%	2026-03-28 15:21:45.311216	\N
15	44	Master's	MBA Project Management	Project Management, Operations	IBA Karachi	2016	2018	f	84%	2026-03-28 15:21:45.349211	\N
16	44	Bachelor's	BS Software Engineering	Software Engineering, Databases	NUST Islamabad	2009	2013	f	79%	2026-03-28 15:21:45.351611	\N
17	45	Bachelor's	BBA Marketing	Digital Marketing, Consumer Behavior, Branding	Bahria University Islamabad	2017	2021	f	80%	2026-03-28 15:21:45.393345	\N
18	46	Master's	MS Data Science	Machine Learning, Statistics, Big Data	LUMS Lahore	2017	2019	f	90%	2026-03-28 15:21:45.428866	\N
19	46	Bachelor's	BS Computer Science	Algorithms, AI, Mathematics	Punjab University Lahore	2012	2016	f	83%	2026-03-28 15:21:45.431184	\N
20	47	Bachelor's	BS Computer Science	Mobile Computing, Software Design	NED University Karachi	2015	2019	f	76%	2026-03-28 15:21:45.476709	\N
21	48	Master's	ACCA	Financial Accounting, Audit, Taxation	ACCA Global	2012	2015	f	82%	2026-03-28 15:21:45.51793	\N
22	48	Bachelor's	B.Com Accounting	Accounting, Business Law, Economics	University of Punjab	2008	2012	f	75%	2026-03-28 15:21:45.52034	\N
23	49	Bachelor's	BS Software Engineering	Software Testing, Quality Assurance	University of Peshawar	2013	2017	f	77%	2026-03-28 15:21:45.558473	\N
24	50	Bachelor's	BSc Electrical Engineering	Power Systems, Control Systems, Electronics	UET Lahore	2006	2010	f	72%	2026-03-28 15:21:45.595795	\N
25	51	Bachelor's	BS Computer Science	Programming, Databases, Web Development	Air University Islamabad	2019	2023	f	86%	2026-03-28 15:21:45.627647	\N
26	52	Master's	MBA Human Resource Management	HR Management, Organizational Behavior	LUMS Lahore	2015	2017	f	86%	2026-03-28 15:21:45.658712	\N
27	52	Bachelor's	BBA	Business Administration	GCU Lahore	2010	2014	f	78%	2026-03-28 15:21:45.661281	\N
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
11	41	Senior Full-Stack Developer	Systems Limited	Full-time	Information Technology	Lahore	2021-01	\N	t	Lead frontend architecture using React/Next.js, mentor junior developers, implement CI/CD pipelines	\N	280,000 PKR	\N	2026-03-28 15:21:45.222055
12	41	Software Engineer	Netsol Technologies	Full-time	Information Technology	Lahore	2018-07	2020-12	f	Developed RESTful APIs, database optimization, unit testing	\N	\N	\N	2026-03-28 15:21:45.225944
13	42	Lead DevOps Engineer	Arbisoft	Full-time	Information Technology	Lahore	2020-03	\N	t	Managing AWS infrastructure, implementing Kubernetes clusters, setting up monitoring with Prometheus/Grafana	\N	350,000 PKR	\N	2026-03-28 15:21:45.267764
14	42	DevOps Engineer	10Pearls	Full-time	Information Technology	Islamabad	2017-01	2020-02	f	CI/CD pipeline setup, Docker containerization, server management	\N	\N	\N	2026-03-28 15:21:45.270573
15	42	System Administrator	PTCL	Full-time	Telecommunications	Islamabad	2015-06	2016-12	f	Linux server administration, network monitoring	\N	\N	\N	2026-03-28 15:21:45.273417
16	43	Senior UI/UX Designer	Airlift (ex)	Full-time	Technology/Startup	Lahore	2021-06	2023-08	f	Led design system creation, conducted user research, designed consumer app experiences for 2M+ users	\N	200,000 PKR	\N	2026-03-28 15:21:45.313882
17	43	UI Designer	VentureDive	Full-time	Information Technology	Karachi	2020-02	2021-05	f	Mobile app UI design, wireframing, prototyping	\N	\N	\N	2026-03-28 15:21:45.315929
18	44	Senior Project Manager	i2c Inc.	Full-time	FinTech	Lahore	2019-04	\N	t	Managing portfolio of 5+ projects, stakeholder communication, resource allocation, budget tracking	\N	450,000 PKR	\N	2026-03-28 15:21:45.35432
19	44	Project Manager	TPS Pakistan	Full-time	FinTech	Karachi	2015-06	2019-03	f	Led payment gateway integration projects, Agile ceremonies, sprint planning	\N	\N	\N	2026-03-28 15:21:45.356625
20	45	Digital Marketing Manager	Zameen.com	Full-time	Real Estate/Tech	Lahore	2022-03	\N	t	Managing SEO strategy, Google Ads campaigns (PKR 5M+/month budget), social media team of 4	\N	180,000 PKR	\N	2026-03-28 15:21:45.396455
21	45	Marketing Executive	Daraz Pakistan	Full-time	E-commerce	Karachi	2021-01	2022-02	f	Social media management, campaign analytics, influencer partnerships	\N	\N	\N	2026-03-28 15:21:45.399316
22	46	Senior Data Scientist	Afiniti	Full-time	AI/Technology	Islamabad	2020-06	\N	t	Building NLP models for customer interactions, A/B testing frameworks, mentoring data science team	\N	400,000 PKR	\N	2026-03-28 15:21:45.433504
23	46	Data Scientist	Careem	Full-time	Ride-hailing/Technology	Lahore	2019-02	2020-05	f	Demand prediction models, driver-rider matching algorithms, pricing optimization	\N	\N	\N	2026-03-28 15:21:45.435976
24	47	Flutter Developer	Folio3	Full-time	Information Technology	Karachi	2021-09	\N	t	Building cross-platform mobile apps, integrating REST APIs, state management with Riverpod	\N	150,000 PKR	\N	2026-03-28 15:21:45.481868
25	47	Junior Mobile Developer	Tekrevol	Full-time	Information Technology	Lahore	2019-11	2021-08	f	Android development with Java/Kotlin, bug fixes, testing	\N	\N	\N	2026-03-28 15:21:45.484781
26	48	Finance Manager	Engro Corporation	Full-time	Manufacturing/Energy	Karachi	2019-01	\N	t	Financial planning, annual budgets of PKR 500M+, internal audits, ERP implementation	\N	500,000 PKR	\N	2026-03-28 15:21:45.523286
27	48	Senior Financial Analyst	Packages Limited	Full-time	Manufacturing	Lahore	2015-06	2018-12	f	Financial modeling, quarterly reporting, variance analysis	\N	\N	\N	2026-03-28 15:21:45.526002
28	49	QA Lead	NetSol Technologies	Full-time	Information Technology	Lahore	2021-01	\N	t	Leading QA team of 6, building automation frameworks, CI/CD integration for tests	\N	220,000 PKR	\N	2026-03-28 15:21:45.560971
29	49	QA Engineer	Bentley Systems	Full-time	Information Technology	Islamabad	2017-08	2020-12	f	Manual and automated testing, regression testing, defect tracking	\N	\N	\N	2026-03-28 15:21:45.563664
30	50	Senior Electrical Engineer	Siemens Pakistan	Full-time	Engineering	Lahore	2016-03	\N	t	PLC programming, power distribution design, project supervision for industrial clients	\N	300,000 PKR	\N	2026-03-28 15:21:45.598392
31	50	Electrical Engineer	WAPDA	Full-time	Energy	Multan	2010-09	2016-02	f	Power grid maintenance, transformer installation, site inspections	\N	\N	\N	2026-03-28 15:21:45.600383
32	51	Software Intern	Techlogix	Internship	Information Technology	Islamabad	2023-06	2023-12	f	Developed internal dashboard in React, API integration, code reviews	\N	\N	\N	2026-03-28 15:21:45.629958
33	52	HR Manager	Jazz (Mobilink)	Full-time	Telecommunications	Islamabad	2020-03	\N	t	Talent acquisition strategy, performance management, employee engagement programs, HRIS management	\N	320,000 PKR	\N	2026-03-28 15:21:45.663633
34	52	Senior HR Executive	Nestle Pakistan	Full-time	FMCG	Lahore	2017-06	2020-02	f	Recruitment, onboarding, payroll coordination, training programs	\N	\N	\N	2026-03-28 15:21:45.666171
\.


--
-- Data for Name: candidate_job_preferences; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_job_preferences (id, candidate_id, preferred_industries, preferred_job_types, preferred_work_modes, preferred_locations, expected_salary, willing_to_relocate, available_to_join, preferred_shift_timing, created_at, current_salary, availability, other_job_type, other_work_mode, other_shift_timing, other_industry, other_location) FROM stdin;
2	3	["Fintech", "E-commerce", "SaaS", "Healthcare"]	["Full-time"]	["Hybrid", "Remote"]	["Islamabad", "Lahore", "Dubai"]	280000	t	1 month	Morning (9 AM - 6 PM)	2026-03-19 10:43:22.976406	220000	Employed - Open to offers	\N	\N	\N	\N	\N
3	4	["SaaS", "Fintech", "E-commerce", "AI/ML"]	["Full-time", "Contract"]	["Remote", "Hybrid"]	["Lahore", "Islamabad", "Remote (Global)"]	400000	t	2 months	Flexible	2026-03-19 10:44:27.527948	320000	Employed - Open to offers	\N	\N	\N	\N	\N
4	5	["Banking & Finance", "Fintech", "Telecommunications", "E-commerce"]	["Full-time"]	["Hybrid", "On-site"]	["Karachi", "Dubai", "Islamabad"]	250000	t	1 month	Morning (9 AM - 6 PM)	2026-03-19 10:45:35.422654	200000	Employed - Open to offers	\N	\N	\N	\N	\N
1	1	["Information Technology", "FinTech", "E-Commerce", "Healthcare / Hospital"]	["Full-time", "Remote", "Other"]	["Remote", "Hybrid", "Other"]	["Karachi", "Lahore", "International", "Multan"]	200,000 PKR / month	t	2024-04-01	Other	2026-03-19 06:11:48.889682	\N	\N	Freelance Projects	Semi-Remote	Split Shift		
5	41	["Information Technology", "FinTech"]	["Full-time"]	["Remote", "Hybrid"]	["Islamabad", "Lahore", "Remote"]	350,000 PKR	t	\N	\N	2026-03-28 15:21:45.246286	280,000 PKR	Immediately	\N	\N	\N	\N	\N
6	42	["Information Technology", "Cloud Computing"]	["Full-time", "Contract"]	["Remote"]	["Lahore", "Remote"]	450,000 PKR	f	\N	\N	2026-03-28 15:21:45.294126	350,000 PKR	1 month notice	\N	\N	\N	\N	\N
7	43	["Information Technology", "E-commerce", "FinTech"]	["Full-time", "Freelance"]	["Hybrid", "Remote"]	["Karachi", "Remote"]	250,000 PKR	f	\N	\N	2026-03-28 15:21:45.335513	200,000 PKR	Immediately	\N	\N	\N	\N	\N
8	44	["FinTech", "Information Technology", "Banking"]	["Full-time"]	["On-site", "Hybrid"]	["Islamabad", "Lahore", "Rawalpindi"]	550,000 PKR	t	\N	\N	2026-03-28 15:21:45.377701	450,000 PKR	1 month notice	\N	\N	\N	\N	\N
9	45	["Technology", "E-commerce", "Digital Marketing"]	["Full-time", "Freelance"]	["Remote", "Hybrid"]	["Islamabad", "Lahore", "Remote"]	220,000 PKR	f	\N	\N	2026-03-28 15:21:45.414761	180,000 PKR	2 weeks	\N	\N	\N	\N	\N
10	46	["Artificial Intelligence", "FinTech", "Healthcare Tech"]	["Full-time"]	["Hybrid", "Remote"]	["Islamabad", "Lahore"]	500,000 PKR	t	\N	\N	2026-03-28 15:21:45.459233	400,000 PKR	1 month notice	\N	\N	\N	\N	\N
11	47	["Information Technology", "Mobile Apps"]	["Full-time"]	["Hybrid"]	["Karachi", "Lahore"]	200,000 PKR	t	\N	\N	2026-03-28 15:21:45.502341	150,000 PKR	Immediately	\N	\N	\N	\N	\N
12	48	["Manufacturing", "Banking", "Corporate"]	["Full-time"]	["On-site"]	["Lahore", "Karachi", "Islamabad"]	600,000 PKR	t	\N	\N	2026-03-28 15:21:45.545151	500,000 PKR	2 months notice	\N	\N	\N	\N	\N
13	49	["Information Technology", "FinTech"]	["Full-time"]	["Remote", "Hybrid"]	["Islamabad", "Lahore", "Remote"]	280,000 PKR	t	\N	\N	2026-03-28 15:21:45.5833	220,000 PKR	Immediately	\N	\N	\N	\N	\N
14	50	["Energy", "Engineering", "Manufacturing"]	["Full-time"]	["On-site"]	["Lahore", "Multan", "Islamabad"]	380,000 PKR	t	\N	\N	2026-03-28 15:21:45.615081	300,000 PKR	1 month notice	\N	\N	\N	\N	\N
15	51	["Information Technology"]	["Full-time", "Internship"]	["On-site", "Hybrid"]	["Islamabad", "Rawalpindi"]	80,000 PKR	f	\N	\N	2026-03-28 15:21:45.646169	\N	Immediately	\N	\N	\N	\N	\N
16	52	["Telecommunications", "Technology", "Banking"]	["Full-time"]	["On-site", "Hybrid"]	["Islamabad", "Lahore"]	400,000 PKR	t	\N	\N	2026-03-28 15:21:45.680379	320,000 PKR	1 month notice	\N	\N	\N	\N	\N
\.


--
-- Data for Name: candidate_password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_password_reset_tokens (id, candidate_id, token, expires_at, used_at, created_at) FROM stdin;
1	41	002b5ea779912375dac61afc6ab015b3c8cd90911ee3b5c616fc589d1036ba9b	2026-04-21 11:58:37.453	2026-04-21 10:58:44.91	2026-04-21 10:58:37.454668
\.


--
-- Data for Name: candidate_privacy_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_privacy_settings (id, candidate_id, profile_visibility, updated_at) FROM stdin;
1	1	public	2026-03-19 06:11:52.92934
2	3	public	2026-03-19 10:43:26.849192
3	4	public	2026-03-19 10:44:31.563796
4	5	public	2026-03-19 10:45:39.249077
5	41	public	2026-03-28 15:21:45.250138
6	42	public	2026-03-28 15:21:45.296578
7	43	public	2026-03-28 15:21:45.338062
8	44	public	2026-03-28 15:21:45.380396
9	45	public	2026-03-28 15:21:45.417526
10	46	public	2026-03-28 15:21:45.461592
11	47	public	2026-03-28 15:21:45.505182
12	48	public	2026-03-28 15:21:45.547667
13	49	public	2026-03-28 15:21:45.585716
14	50	public	2026-03-28 15:21:45.617598
15	51	public	2026-03-28 15:21:45.648482
16	52	public	2026-03-28 15:21:45.683722
\.


--
-- Data for Name: candidate_profile_insights; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_profile_insights (id, candidate_id, completion_percentage, basic_info_complete, education_complete, experience_complete, skills_complete, certifications_complete, projects_complete, preferences_complete, resume_score, ai_suggestions, skill_gap_analysis, ai_job_match_score, missing_sections, updated_at) FROM stdin;
8	38	14	t	f	f	f	f	f	f	14	["Add a professional overview to increase visibility", "Add more skills to improve job matching accuracy", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	12	["Education", "Experience", "Skills", "Certifications", "Projects", "Job Preferences"]	2026-03-22 21:14:40.384
7	37	14	t	f	f	f	f	f	f	14	["Add a professional overview to increase visibility", "Add more skills to improve job matching accuracy", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	12	["Education", "Experience", "Skills", "Certifications", "Projects", "Job Preferences"]	2026-03-20 22:19:52.251
1	1	100	t	t	t	t	t	t	t	100	["Add a professional profile photo to stand out"]	["Communication skills are highly valued by recruiters", "Project management skills improve career growth opportunities"]	85	[]	2026-04-19 09:10:47.418
9	41	61	t	t	t	t	t	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.256921
10	42	72	t	t	t	t	t	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.301572
11	43	65	t	t	t	t	f	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.343204
3	3	100	t	t	t	t	t	t	t	100	["Add a professional profile photo to stand out"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	85	[]	2026-03-19 10:45:50.377
2	2	14	t	f	f	f	f	f	f	14	["Add a professional overview to increase visibility", "Add more skills to improve job matching accuracy", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	12	["Education", "Experience", "Skills", "Certifications", "Projects", "Job Preferences"]	2026-03-19 07:51:45.131
12	44	71	t	t	t	t	t	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.386312
5	5	100	t	t	t	t	t	t	t	100	["Add a professional profile photo to stand out"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	85	[]	2026-03-19 10:45:55.37
13	45	71	t	t	t	t	f	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.422152
14	46	73	t	t	t	t	t	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.467417
15	47	80	t	t	t	t	f	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.511064
16	48	73	t	t	t	t	t	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.552479
17	49	73	t	t	t	t	t	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.589983
18	50	62	t	t	t	t	f	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.621991
19	51	76	t	t	t	t	f	f	t	\N	[]	[]	\N	[]	2026-03-28 15:21:45.653236
4	4	100	t	t	t	t	t	t	t	100	["Add a professional profile photo to stand out"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	85	[]	2026-03-19 17:57:31.066
6	36	0	f	f	f	f	f	f	f	0	["Add a professional overview to increase visibility", "Add more skills to improve job matching accuracy", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	0	["Basic Info", "Education", "Experience", "Skills", "Certifications", "Projects", "Job Preferences"]	2026-03-20 21:59:31.366
20	52	71	t	t	t	t	f	f	t	71	["Add a professional overview to increase visibility", "Add a professional profile photo to stand out", "Include certifications to validate your expertise", "Showcase portfolio projects to demonstrate practical skills"]	["Communication skills are highly valued by recruiters", "Leadership experience differentiates senior candidates", "Project management skills improve career growth opportunities"]	60	["Certifications", "Projects"]	2026-04-19 11:04:30.282
\.


--
-- Data for Name: candidate_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_profiles (id, full_name, email, phone, cnic, date_of_birth, gender, city, current_address, social_profile, portfolio_website, professional_summary, professional_overview, profile_photo_url, email_verified, phone_verified, profile_status, created_at, updated_at, password_hash, country, state, area, current_stage, skill_based, admin_notes, admin_areas_of_strength, admin_areas_of_improvement, blacklist_reason, blacklisted_at, blacklisted_by) FROM stdin;
42	Muhammad Usman Ali	usman.ali@example.com	0333-9876543	35202-9876543-1	1993-08-22	Male	Lahore	\N	\N	\N	DevOps engineer with expertise in AWS, Docker, Kubernetes, and CI/CD pipelines. 7 years of experience managing cloud infrastructure for high-traffic applications.	\N	\N	f	f	verified	2026-03-28 15:21:45.262202	2026-03-28 15:21:45.262202	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Punjab	Gulberg	applied	White Collar	\N	\N	\N	\N	\N	\N
2	Sara Khan	sara.khan@example.com	+92-321-9876543	35202-9876543-2	1998-07-22	Female	Lahore	Flat 12, DHA Phase 5, Lahore	\N	\N	UI/UX Designer and Frontend Developer with 3 years of experience creating intuitive digital experiences. Proficient in Figma, React, and design systems.	\N	\N	t	f	active	2026-03-19 06:12:00.681556	2026-03-19 06:12:00.681556	$2b$10$hEzusCbYT3bXXlpkXoBcLugjjbJKGSwjuYfm/LpL.wovjn21teAf.	\N	\N	\N	new	\N	\N	\N	\N	\N	\N	\N
3	Fatima Ali	fatima.ali@example.com	03211234567	42201-1234567-8	1996-08-15	Female	Islamabad	House 45, Street 12, F-7/2, Islamabad	https://linkedin.com/in/fatima-ali-ux	https://fatima-designs.com	Creative UI/UX Designer with 4+ years of experience crafting user-centered digital products for fintech and e-commerce platforms.	I am a passionate UX designer who believes great design solves real problems. I have designed products used by over 2 million users across Pakistan and the Middle East. My approach combines data-driven insights with creative storytelling to build intuitive, accessible interfaces. I thrive in collaborative environments and love mentoring junior designers.	\N	t	t	active	2026-03-19 10:42:15.824555	2026-03-19 10:42:15.824555	$2b$10$MbgcmR8PZ59TX.a714b/LePR1YkQ31JGzPLMCQD5gqpoxo.GiHlAK	\N	\N	\N	new	\N	\N	\N	\N	\N	\N	\N
4	Usman Tariq	usman.tariq@example.com	03451234567	35202-9876543-1	1994-03-22	Male	Lahore	Apartment 8B, Gulberg III, Lahore	https://linkedin.com/in/usman-tariq-dev	https://github.com/usmantariq	Full-Stack Developer with 5+ years building scalable web applications. Expert in React, Node.js, TypeScript, and cloud architecture. Led engineering teams of up to 6 developers.	I am a software engineer passionate about building products that scale. Over the past 5 years, I have worked on SaaS platforms handling 50K+ daily active users. I love clean architecture, test-driven development, and mentoring engineers. When I am not coding, I contribute to open-source projects and write technical blogs.	\N	t	t	active	2026-03-19 10:42:20.000054	2026-03-19 10:42:20.000054	$2b$10$MbgcmR8PZ59TX.a714b/LePR1YkQ31JGzPLMCQD5gqpoxo.GiHlAK	\N	\N	\N	new	\N	\N	\N	\N	\N	\N	\N
36	Test Registration User	testreguser_1774043921628@example.com	+92 3001234567	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	draft	2026-03-20 21:59:29.682668	2026-03-20 21:59:29.682668	$2b$10$St705MpbGFyb6Q9yt35Kwue1VbwJf7O3HtSCwDtOMqz.2ORxOYkFW	\N	\N	\N	new	\N	\N	\N	\N	\N	\N	\N
37	Error Test User	errortest_1774045170009@example.com	+92 1112223330	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	draft	2026-03-20 22:19:37.165877	2026-03-20 22:19:37.165877	$2b$10$pgk.Hi1PIlp0KcHkF1tTF.bdryq91hRdP8Q7HmW8bWhq4a2D16Obi	\N	\N	\N	new	\N	\N	\N	\N	\N	\N	\N
5	Ayesha Malik	ayesha.malik@example.com	03001234567	61101-5432167-9	1997-11-10	Female	Karachi	Flat 302, Block A, Clifton, Karachi	https://linkedin.com/in/ayesha-malik-analytics		Data-driven Business Analyst with 3+ years in banking and fintech. Skilled in SQL, Python, Power BI, and process optimization. Passionate about turning data into actionable business insights.	I bridge the gap between business needs and technology solutions. With experience at two of Pakistan's top banks, I specialize in requirements gathering, data analysis, and process improvement. I have led digital transformation projects that saved over PKR 15 million annually. I believe in using data to tell compelling stories that drive better decisions.	\N	t	t	active	2026-03-19 10:42:24.071598	2026-03-20 22:37:44.893	$2b$10$MbgcmR8PZ59TX.a714b/LePR1YkQ31JGzPLMCQD5gqpoxo.GiHlAK	\N	\N	\N	reviewed	\N	\N	\N	\N	\N	\N	\N
43	Ayesha Siddiqui	ayesha.siddiqui@example.com	0321-5551234	42101-5551234-6	1998-11-05	Female	Karachi	\N	\N	\N	UI/UX Designer with a keen eye for aesthetics and deep understanding of user behavior. Experienced in designing mobile apps, web platforms, and design systems for startups and enterprises.	\N	\N	f	f	verified	2026-03-28 15:21:45.307881	2026-03-28 15:21:45.307881	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Sindh	Clifton	shortlisted	White Collar	\N	\N	\N	\N	\N	\N
38	Abdul Qayyum	qayyum.mughal10@gmail.com	+92 3334199233	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	reviewed	2026-03-21 14:23:14.00729	2026-03-22 20:18:45.111	$2b$10$Us4a4fx9QnGYUGkJokkK6.WfRUaqjY7cSTZvy3XRCdYcW7N/Y7LfW	\N	\N	\N	shortlisted	white_collar	\N	\N	\N	\N	\N	\N
40	Test Candidate	test.candidate+autotest@gethired360.com	+10000000000	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	f	f	New	2026-03-22 21:11:56.025922	2026-03-27 18:28:07.55	\N	\N	\N	\N	screening	\N	Excellent candidate with strong technical background			\N	\N	\N
44	Bilal Ahmed Qureshi	bilal.qureshi@example.com	0345-7778899	37405-7778899-3	1991-05-12	Male	Rawalpindi	\N	\N	\N	Seasoned project manager with PMP certification and 10+ years of experience delivering complex IT projects. Expert in Agile/Scrum methodologies and cross-functional team leadership.	\N	\N	f	f	verified	2026-03-28 15:21:45.346497	2026-03-28 15:21:45.346497	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Punjab	Satellite Town	interview	White Collar	\N	\N	\N	\N	\N	\N
45	Zara Noor Malik	zara.malik@example.com	0312-1112233	61101-1112233-4	1999-07-20	Female	Islamabad	\N	\N	\N	Digital marketing specialist with expertise in SEO, social media, and performance marketing. Have grown organic traffic by 400%+ for multiple Pakistani startups.	\N	\N	f	f	reviewed	2026-03-28 15:21:45.389913	2026-03-28 15:21:45.389913	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Islamabad Capital Territory	F-8	applied	White Collar	\N	\N	\N	\N	\N	\N
46	Hassan Raza Sheikh	hassan.sheikh@example.com	0300-4445566	35201-4445566-7	1994-02-10	Male	Lahore	\N	\N	\N	Data scientist and machine learning engineer with strong foundation in Python, deep learning, and NLP. Published researcher with experience building production ML models at scale.	\N	\N	f	f	verified	2026-03-28 15:21:45.425111	2026-03-28 15:21:45.425111	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Punjab	Gulberg	offered	White Collar	\N	\N	\N	\N	\N	\N
47	Sana Tariq	sana.tariq@example.com	0334-6667788	42201-6667788-2	1997-09-30	Female	Karachi	\N	\N	\N	Flutter developer with 3 years of experience building cross-platform mobile apps. Passionate about creating smooth, responsive UIs with clean code architecture.	\N	\N	f	f	reviewed	2026-03-28 15:21:45.472796	2026-03-28 15:21:45.472796	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Sindh	Clifton	applied	White Collar	\N	\N	\N	\N	\N	\N
41	Fatima Zahra Khan	fatima.khan@example.com	0301-2345678	61101-1234567-8	1996-03-15	Female	Islamabad	\N	\N	\N	Full-stack developer with 5+ years of experience building scalable web applications using React, Node.js, and PostgreSQL. Passionate about clean architecture and user-centric design.	\N	\N	f	f	verified	2026-03-28 15:21:45.210533	2026-04-21 10:58:44.905	$2b$10$GTzMcAtKi8PzKfSWnpuPyOxEiDvLvA7nqOY/u/iQTGxHAU/EiW14K	Pakistan	Islamabad Capital Territory	F-8	applied	White Collar	\N	\N	\N	\N	\N	\N
48	Imran Khalid	imran.khalid@example.com	0315-8889900	35101-8889900-5	1990-12-01	Male	Faisalabad	\N	\N	\N	Chartered accountant and financial analyst with 12 years of corporate finance experience. Expert in financial modeling, budgeting, and ERP systems.	\N	\N	f	f	verified	2026-03-28 15:21:45.51501	2026-03-28 15:21:45.51501	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Punjab	Madina Town	hired	White Collar	\N	\N	\N	\N	\N	\N
49	Nadia Pervez	nadia.pervez@example.com	0322-2223344	61101-2223344-9	1995-04-18	Female	Peshawar	\N	\N	\N	QA engineer specializing in test automation with Selenium, Cypress, and Playwright. Experienced in building test frameworks from scratch and implementing QA processes.	\N	\N	f	f	new	2026-03-28 15:21:45.555959	2026-03-28 15:21:45.555959	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Khyber Pakhtunkhwa	Hayatabad	applied	White Collar	\N	\N	\N	\N	\N	\N
50	Tariq Mehmood	tariq.mehmood@example.com	0346-5556677	35202-5556677-0	1988-01-25	Male	Multan	\N	\N	\N	Electrical engineer with 14 years of experience in power systems, PLC programming, and industrial automation. Experienced in managing large-scale infrastructure projects.	\N	\N	f	f	verified	2026-03-28 15:21:45.59312	2026-03-28 15:21:45.59312	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Punjab	Bosan Road	applied	Grey Collar	\N	\N	\N	\N	\N	\N
51	Rabia Anwar	rabia.anwar@example.com	0311-3334455	61101-3334455-1	2000-06-08	Female	Islamabad	\N	\N	\N	Fresh graduate with strong academic foundation in computer science. Eager to start a career in software development with skills in Java, Python, and web technologies.	\N	\N	f	f	new	2026-03-28 15:21:45.624947	2026-03-28 15:21:45.624947	$2b$10$hLj2G2rHSQg6q8/M3I3vieg98LRn2ge9HGjba47h3W9RgTxNQpuvG	Pakistan	Islamabad Capital Territory	F-8	applied	New Collar	\N	\N	\N	\N	\N	\N
1	Ahmed Hassan	ahmed.hassan@example.com	+92-300-1234567	42101-1234567-8	1995-03-15	Male	Karachi	House 45, Block 5, Gulshan-e-Iqbal, Karachi	https://linkedin.com/in/ahmedhassan	https://ahmedhassan.dev	Full-stack software engineer with 5+ years of experience building scalable web applications. Passionate about clean code and modern development practices.	Experienced Full-Stack Developer specializing in React and Node.js with a proven track record of delivering high-quality software solutions. I bring expertise in cloud architecture, API design, and team leadership to every project. Currently seeking senior engineering roles in product-driven companies.	\N	t	t	new	2026-03-19 06:10:40.076517	2026-04-20 13:25:03.113	$2b$10$hEzusCbYT3bXXlpkXoBcLugjjbJKGSwjuYfm/LpL.wovjn21teAf.	\N	\N	\N	applied	\N	Test note	Strong coder	Needs work on communication	\N	\N	\N
52	Kamran Javed	kamran.javed@example.com	0303-7778800	35202-7778800-4	1992-10-14	Male	Sialkot	\N	\N	https://kamranjaved.dev	HR professional with expertise in talent acquisition, employee engagement, and HR analytics. Successfully recruited 500+ professionals across tech and manufacturing sectors.	\N	\N	f	f	new	2026-03-28 15:21:45.656467	2026-04-20 13:29:11.65	$2b$10$N0PK1mU/4KizrfAV9lPqheoMX1hATJ8IFWeXsWf5hhTcJn1QF1cWC	Pakistan	Punjab	Cantt	applied	White Collar	\N	\N	\N	\N	\N	\N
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
2	41	t	f	2026-03-28 15:21:45.253462
3	42	t	f	2026-03-28 15:21:45.299024
4	43	t	f	2026-03-28 15:21:45.340668
5	44	t	f	2026-03-28 15:21:45.383055
6	45	t	f	2026-03-28 15:21:45.419995
7	46	t	f	2026-03-28 15:21:45.464499
8	47	t	f	2026-03-28 15:21:45.507998
9	48	t	f	2026-03-28 15:21:45.550099
10	49	t	f	2026-03-28 15:21:45.588127
11	50	t	f	2026-03-28 15:21:45.619756
12	51	t	f	2026-03-28 15:21:45.650967
13	52	t	f	2026-03-28 15:21:45.685961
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
39	41	React	Information Technology	Expert	5	t	2026-03-28 15:21:45.229324	\N
40	41	Node.js	Information Technology	Expert	5	f	2026-03-28 15:21:45.233158	\N
41	41	TypeScript	Information Technology	Advanced	4	f	2026-03-28 15:21:45.235936	\N
42	41	PostgreSQL	Information Technology	Advanced	4	f	2026-03-28 15:21:45.237908	\N
43	41	AWS	Information Technology	Intermediate	2	f	2026-03-28 15:21:45.240159	\N
44	42	AWS	Information Technology	Expert	6	t	2026-03-28 15:21:45.27612	\N
45	42	Docker	Information Technology	Expert	5	f	2026-03-28 15:21:45.278375	\N
46	42	Kubernetes	Information Technology	Advanced	4	f	2026-03-28 15:21:45.280834	\N
47	42	Terraform	Information Technology	Advanced	3	f	2026-03-28 15:21:45.283244	\N
48	42	Jenkins	Information Technology	Advanced	5	f	2026-03-28 15:21:45.28513	\N
49	42	Linux Administration	Information Technology	Expert	7	f	2026-03-28 15:21:45.287508	\N
50	43	Figma	Design & Creative	Expert	4	t	2026-03-28 15:21:45.31849	\N
51	43	Adobe XD	Design & Creative	Advanced	3	f	2026-03-28 15:21:45.320828	\N
52	43	User Research	Design & Creative	Advanced	3	f	2026-03-28 15:21:45.323608	\N
53	43	Prototyping	Design & Creative	Expert	4	f	2026-03-28 15:21:45.32734	\N
54	43	Design Systems	Design & Creative	Advanced	2	f	2026-03-28 15:21:45.330156	\N
55	43	HTML/CSS	Information Technology	Intermediate	2	f	2026-03-28 15:21:45.332648	\N
56	44	Agile/Scrum	Business & Management	Expert	8	t	2026-03-28 15:21:45.359167	\N
57	44	JIRA	Business & Management	Expert	7	f	2026-03-28 15:21:45.361894	\N
58	44	Stakeholder Management	Business & Management	Expert	8	f	2026-03-28 15:21:45.364436	\N
59	44	Risk Management	Business & Management	Advanced	6	f	2026-03-28 15:21:45.367709	\N
60	44	PMP	Business & Management	Expert	5	f	2026-03-28 15:21:45.370124	\N
61	45	SEO Strategy	Digital Marketing	Expert	4	t	2026-03-28 15:21:45.402034	\N
62	45	Google Ads	Digital Marketing	Advanced	3	f	2026-03-28 15:21:45.404642	\N
63	45	Google Analytics	Digital Marketing	Advanced	4	f	2026-03-28 15:21:45.407089	\N
64	45	Facebook Ads	Digital Marketing	Advanced	3	f	2026-03-28 15:21:45.409702	\N
65	45	Content Writing	Digital Marketing	Advanced	4	f	2026-03-28 15:21:45.412127	\N
66	46	Python	Information Technology	Expert	7	t	2026-03-28 15:21:45.438405	\N
67	46	TensorFlow	Information Technology	Expert	5	f	2026-03-28 15:21:45.440404	\N
68	46	NLP	Information Technology	Expert	4	f	2026-03-28 15:21:45.44247	\N
69	46	Deep Learning	Information Technology	Advanced	4	f	2026-03-28 15:21:45.445368	\N
70	46	Data Analysis	Information Technology	Expert	6	f	2026-03-28 15:21:45.448743	\N
71	46	Scikit-learn	Information Technology	Expert	6	f	2026-03-28 15:21:45.451575	\N
72	47	Flutter	Information Technology	Advanced	3	t	2026-03-28 15:21:45.487751	\N
73	47	Dart	Information Technology	Advanced	3	f	2026-03-28 15:21:45.490552	\N
74	47	Kotlin	Information Technology	Intermediate	2	f	2026-03-28 15:21:45.493338	\N
75	47	Firebase	Information Technology	Advanced	3	f	2026-03-28 15:21:45.496006	\N
76	47	REST APIs	Information Technology	Advanced	3	f	2026-03-28 15:21:45.499439	\N
77	48	Financial Modeling	Finance & Accounting	Expert	10	t	2026-03-28 15:21:45.528398	\N
78	48	SAP	Finance & Accounting	Expert	8	f	2026-03-28 15:21:45.530906	\N
79	48	Budgeting	Finance & Accounting	Expert	10	f	2026-03-28 15:21:45.532854	\N
80	48	Financial Reporting	Finance & Accounting	Expert	12	f	2026-03-28 15:21:45.535427	\N
81	48	Auditing	Finance & Accounting	Advanced	8	f	2026-03-28 15:21:45.53749	\N
82	49	Selenium	Information Technology	Expert	6	t	2026-03-28 15:21:45.566157	\N
83	49	Cypress	Information Technology	Advanced	3	f	2026-03-28 15:21:45.568558	\N
84	49	Playwright	Information Technology	Advanced	2	f	2026-03-28 15:21:45.571103	\N
85	49	Jest	Information Technology	Advanced	3	f	2026-03-28 15:21:45.573499	\N
86	49	API Testing	Information Technology	Expert	5	f	2026-03-28 15:21:45.575922	\N
87	49	Manual Testing	Information Technology	Expert	7	f	2026-03-28 15:21:45.578299	\N
88	50	PLC Programming	Engineering	Expert	10	t	2026-03-28 15:21:45.602717	\N
89	50	AutoCAD Electrical	Engineering	Expert	12	f	2026-03-28 15:21:45.605133	\N
90	50	Power Systems	Engineering	Expert	14	f	2026-03-28 15:21:45.607647	\N
91	50	Circuit Design	Engineering	Advanced	10	f	2026-03-28 15:21:45.610161	\N
92	50	IoT	Engineering	Intermediate	2	f	2026-03-28 15:21:45.612585	\N
93	51	Java	Information Technology	Intermediate	1	t	2026-03-28 15:21:45.632692	\N
94	51	Python	Information Technology	Intermediate	1	f	2026-03-28 15:21:45.635377	\N
95	51	React	Information Technology	Beginner	1	f	2026-03-28 15:21:45.638395	\N
96	51	PostgreSQL	Information Technology	Beginner	1	f	2026-03-28 15:21:45.64084	\N
97	51	HTML/CSS	Information Technology	Intermediate	2	f	2026-03-28 15:21:45.643771	\N
98	52	Talent Acquisition	Business & Management	Expert	7	t	2026-03-28 15:21:45.66838	\N
99	52	Employee Engagement	Business & Management	Advanced	5	f	2026-03-28 15:21:45.67079	\N
100	52	HR Analytics	Business & Management	Advanced	4	f	2026-03-28 15:21:45.67303	\N
101	52	Performance Management	Business & Management	Expert	6	f	2026-03-28 15:21:45.675488	\N
102	52	Payroll Management	Business & Management	Advanced	5	f	2026-03-28 15:21:45.677975	\N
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
-- Data for Name: channel_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.channel_accounts (id, channel, display_name, is_enabled, config, webhook_verify_token, last_verified_at, last_error, notes, created_at, updated_at) FROM stdin;
1	webchat	Website Chat	t	{}	\N	\N	\N	\N	2026-04-25 08:20:44.413387	2026-04-25 08:20:44.413387
2	whatsapp	WhatsApp Business	f	{"wabaId": "999888777", "appSecret": "secret-abc", "accessToken": "y", "phoneNumberId": "x"}	901db94316b82a859ce664eafc5d14b29351e370d6fe139a	2026-04-25 08:23:06.484	\N	\N	2026-04-25 08:22:59.756204	2026-04-25 08:26:20.152
\.


--
-- Data for Name: chat_messages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.chat_messages (id, conversation_id, channel, direction, external_message_id, text, media_url, media_type, payload, status, error_message, sent_by_admin_id, sent_by_admin_name, occurred_at, created_at) FROM stdin;
1	1	webchat	in	\N	Hi from smoke test	\N	\N	{}	delivered	\N	\N	\N	2026-04-25 08:20:44.447	2026-04-25 08:20:44.461815
2	1	webchat	out	\N	Thanks for reaching out!	\N	\N	{}	sent	\N	1	Admin User	2026-04-25 08:22:35.581	2026-04-25 08:22:35.582662
3	2	webchat	in	\N	hello again	\N	\N	{}	delivered	\N	\N	\N	2026-04-25 08:26:19.219	2026-04-25 08:26:19.234494
4	3	webchat	in	\N	hi	\N	\N	{}	delivered	\N	\N	\N	2026-04-25 08:26:19.288	2026-04-25 08:26:19.294281
5	4	webchat	in	\N	msg 1	\N	\N	{}	delivered	\N	\N	\N	2026-04-25 08:26:19.336	2026-04-25 08:26:19.342373
6	4	webchat	in	\N	msg 2	\N	\N	{}	delivered	\N	\N	\N	2026-04-25 08:26:19.384	2026-04-25 08:26:19.385815
7	4	webchat	in	\N	msg 3	\N	\N	{}	delivered	\N	\N	\N	2026-04-25 08:26:19.432	2026-04-25 08:26:19.433823
8	4	webchat	in	\N	msg 4	\N	\N	{}	delivered	\N	\N	\N	2026-04-25 08:26:19.479	2026-04-25 08:26:19.483791
9	4	webchat	in	\N	msg 5	\N	\N	{}	delivered	\N	\N	\N	2026-04-25 08:26:19.539	2026-04-25 08:26:19.540619
\.


--
-- Data for Name: cms_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cms_settings (id, key, value, label, section, updated_at) FROM stdin;
2	hero_slides	[{"badge":"AI-Powered Matching","headline":["Find Your Perfect","Career Match"],"sub":"Smart algorithms connect you with jobs that fit your skills, experience, and aspirations. No more endless scrolling."},{"badge":"Verified Candidates","headline":["Hire Top Talent","In Record Time"],"sub":"Access 80,000+ verified professionals across Pakistan. Post a job and get matched candidates within hours."},{"badge":"Complete Platform","headline":["Build. Apply.","Get Hired."],"sub":"Create your professional profile, generate a polished CV, and apply to top companies — all in one platform."}]	Hero Slides	home	2026-05-02 20:48:40.0933
3	trust_brands	["Systems Limited","10Pearls","Arbisoft","TRG Pakistan","Netsol","Confiz","Jazz","Daraz","Folio3","Tkxel","HBL","Contour Software"]	Trust Brands	home	2026-05-02 20:48:40.0933
4	stats	[{"value":"80,000+","label":"Verified candidates in our network"},{"value":"48 hr","label":"Average time to first shortlist"},{"value":"92%","label":"Long-term retention of placed talent"},{"value":"150+","label":"Companies hire with us every year"}]	Stats Bar	for_employers	2026-05-02 20:48:40.0933
5	testimonials	[{"name":"Adnan R.","title":"Founder, FinTech Startup","quote":"We needed a senior backend engineer in two weeks. GetHired360 sent us five strong candidates in 72 hours — we hired one of them and he's still our tech lead today."},{"name":"Sara M.","title":"HR Head, E-commerce Group","quote":"Their HR-led interviews saved my team an entire month of work. The shortlisted candidates were already pre-screened and salary-aligned. Phenomenal experience."},{"name":"Imran K.","title":"CEO, Logistics Firm","quote":"I tried three other agencies before. GetHired360 is the first one that actually understood my business. The replacement guarantee gave me confidence to commit."}]	Testimonials	for_employers	2026-05-02 20:48:40.0933
6	packages	[{"name":"Starter Hiring Plan","price":"PKR 10,000","tagline":"Quick access to qualified candidates","bestFor":"Small businesses or quick hiring needs","note":"You manage interviews and final selection","popular":false,"features":["Job posting on our hiring platform","Targeted ad campaigns to attract candidates","Smart candidate sourcing based on your requirements","Top 5 pre-screened CVs delivered to you"],"bonus":[]},{"name":"Professional Hiring Plan","price":"Half Salary Commission","tagline":"Expert shortlisting & interviewing support","bestFor":"Growing companies that need reliable hiring support","note":"We handle sourcing + interviews, you stay involved","popular":true,"features":["Job posting on our platform","Targeted ad campaigns to reach the right audience","Advanced candidate sourcing & screening","HR-led interviews by our expert recruitment team","Final selection of the most suitable candidate"],"bonus":["You can join as a panelist during interviews"]},{"name":"Premium Hiring Plan","price":"Full Salary Commission","tagline":"Zero hassle, guaranteed results","bestFor":"Companies that want fully managed, stress-free hiring","note":"We handle everything from start to finish","popular":false,"features":["Job posting + targeted ad campaigns","Deep candidate sourcing, screening & shortlisting","End-to-end HR-managed interviews & hiring","Option to join as a panelist","Full documentation & verification handling"],"bonus":["2 FREE replacements within 30 days","Risk-free hiring experience"]}]	Hiring Packages	services	2026-05-02 20:48:40.0933
1	general	{"phone1":"0325 5088848","phone2":"0326 5088848","email":"info@gethired360.com","address1":"Islamabad, Pakistan","address2":"Hull, UK","whatsapp":"923334199233","tagline":"Pakistan's intelligent recruitment platform connecting top talent with leading employers."}	General Settings	general	2026-05-02 21:05:03.683
10	seo	{"siteName":"GetHired360","titleTemplate":"%s | GetHired360","defaultTitle":"GetHired360 — Find Your Perfect Career Match in Pakistan","defaultDescription":"Test description for SEO verification - GetHired360 Pakistan","defaultKeywords":"jobs in Pakistan, recruitment Pakistan, hiring platform, AI job matching, career portal, employer hiring, candidate profile, Lahore jobs, Karachi jobs, Islamabad jobs","robots":"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1","canonicalBase":"https://gethired360.com","ogImage":"https://gethired360.com/opengraph.jpg","twitterHandle":"@gethired360","twitterCard":"summary_large_image","googleVerification":"","bingVerification":"","schema":{"orgName":"GetHired360","orgUrl":"https://gethired360.com","orgLogo":"https://gethired360.com/favicon.svg","foundingYear":"2024","description":"Recruitment platform connecting skilled professionals in Pakistan with top employers through AI-powered job matching.","sameAs":[]},"pages":{"home":{"title":"Test Home Title SEO","description":"Find the best jobs in Pakistan with GetHired360. Create your profile, explore opportunities, and get matched with top employers using smart technology.","keywords":"jobs in Pakistan, recruitment Pakistan, job search, career portal, Islamabad jobs, Lahore jobs, Karachi jobs"},"jobs":{"title":"Browse Jobs in Pakistan","description":"Explore the latest job openings across Pakistan — software, marketing, sales, finance and more. AI-matched roles from top employers, updated daily.","keywords":"jobs in Pakistan, job openings, Islamabad jobs, Karachi jobs, Lahore jobs, tech jobs Pakistan, job search"},"forEmployers":{"title":"Hire Smarter With GetHired360 — Recruitment Agency for Business Owners","description":"GetHired360 is the smart hiring partner for Pakistani business owners. We source industry leaders, screen, interview and assess so you only meet the right candidates.","keywords":"hire in Pakistan, recruitment agency Pakistan, employer hiring platform, HR outsourcing Pakistan, staffing Pakistan"},"services":{"title":"Recruitment Services for Employers","description":"End-to-end recruitment solutions: candidate sourcing, vetting, interview scheduling, hiring reports and on-boarding support — built for employers in Pakistan.","keywords":"recruitment services Pakistan, hiring packages, HR services, staffing agency Pakistan, recruitment plans"},"contact":{"title":"Contact Us","description":"Get in touch with the GetHired360 team — we're here to help with hiring, candidate support, partnerships and product questions.","keywords":"contact GetHired360, recruitment agency contact, hiring support Pakistan"}}}	\N	\N	2026-05-02 21:45:39.343
\.


--
-- Data for Name: conversations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.conversations (id, channel_account_id, channel, external_user_id, external_user_name, external_user_phone, external_user_email, external_user_avatar, last_message_text, last_message_at, last_inbound_at, unread_count, status, assigned_to, lead_id, metadata, created_at, updated_at) FROM stdin;
1	1	webchat	test-sess-1	Smoke Test	\N	smoke@test.com	\N	Thanks for reaching out!	2026-04-25 08:22:35.586	2026-04-25 08:20:44.447	0	open	\N	8	{}	2026-04-25 08:20:44.449883	2026-04-25 08:22:35.586
2	1	webchat	smoke-2	Anon	\N	\N	\N	hello again	2026-04-25 08:26:19.219	2026-04-25 08:26:19.219	1	open	\N	\N	{}	2026-04-25 08:26:19.22205	2026-04-25 08:26:19.22205
3	1	webchat	anon-x	NoContactInfo	\N	\N	\N	hi	2026-04-25 08:26:19.288	2026-04-25 08:26:19.288	1	open	\N	\N	{}	2026-04-25 08:26:19.290166	2026-04-25 08:26:19.290166
4	1	webchat	rate-test	\N	\N	\N	\N	msg 5	2026-04-25 08:26:19.539	2026-04-25 08:26:19.539	0	open	\N	\N	{}	2026-04-25 08:26:19.338421	2026-04-25 08:26:19.539
\.


--
-- Data for Name: email_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.email_settings (id, key, value, updated_at) FROM stdin;
1	smtp_host	smtp.gmail.com	2026-03-28 14:51:31.281326
2	smtp_port	587	2026-03-28 14:51:31.314333
3	smtp_user	test@gmail.com	2026-03-28 14:51:31.318799
4	smtp_secure	false	2026-03-28 14:51:31.322598
5	smtp_from_name	GetHired360 Test	2026-03-28 14:51:31.325996
6	smtp_from_email	noreply@gethired360.com	2026-03-28 14:51:31.329502
7	admin_notification_email		2026-03-28 14:51:31.33323
8	disabled_triggers	[]	2026-03-28 14:51:50.575
\.


--
-- Data for Name: employer_password_reset_tokens; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employer_password_reset_tokens (id, employer_id, token, expires_at, used_at, created_at) FROM stdin;
1	5	3f3c2c3d124856b869d11f252509d43de4b20e7186754ac19d3aa2d5faa6cec1	2026-04-21 11:58:52.335	2026-04-21 10:58:52.528	2026-04-21 10:58:52.336211
\.


--
-- Data for Name: employer_requirements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employer_requirements (id, employer_id, company_name, contact_person, contact_email, contact_phone, job_title, department, job_category, job_subcategory, number_of_positions, job_type, work_mode, location, experience_min, experience_max, required_education, required_degree, required_skills, skill_ids, preferred_certifications, salary_min, salary_max, salary_negotiable, joining_date, job_description, responsibilities, additional_requirements, benefits, status, priority, converted_job_id, admin_notes, submitted_by, created_at, updated_at, terms_and_conditions, proposed_charges, charges_type, charges_notes, payment_status, payments, selected_package, company_address, job_stage, lead_id, document_ids, assigned_admin_user_id, terms_conditions_ids, agreed_payment_note) FROM stdin;
2	5	Test Corp	Test Employer	test.employer@example.com	+92-300-1234567	Full Stack Developer	Engineering	\N	\N	2	Full-time	On-site	Lahore, Pakistan	2	5	\N	\N	["React", "Node.js"]	[]	[]	\N	\N	f	\N	We need a skilled full stack developer	\N	\N	\N	submitted	normal	\N	\N	Test Employer	2026-03-27 19:33:09.298516	2026-03-27 19:33:09.298516	\N	\N	per_hire	\N	unpaid	[]	\N	\N	requirement	\N	[]	\N	[]	\N
3	7	TechVista Solutions	Ali Raza	ali.raza@techvista.pk	0321-1111222	Angular Developer	\N	\N	\N	2	Full-time	Hybrid	Islamabad	3	5	Bachelor's	\N	["Angular", "TypeScript", "RxJS"]	[]	[]	180000	300000	f	\N	Need Angular developers for a government portal project.	\N	\N	\N	submitted	normal	\N	\N	\N	2026-03-28 15:21:46.389755	2026-03-28 15:21:46.389755	\N	\N	per_hire	\N	unpaid	[]	\N	\N	requirement	\N	[]	\N	[]	\N
4	9	PayFast Technologies	Omar Farooq	omar@payfast.pk	0345-5556666	Blockchain Developer	\N	\N	\N	1	Full-time	Remote	Karachi	4	7	Bachelor's	\N	["Solidity", "Web3.js", "Ethereum", "Node.js"]	[]	[]	400000	600000	f	\N	Building crypto payment integration for our platform.	\N	\N	\N	in_review	normal	\N	\N	\N	2026-03-28 15:21:46.392539	2026-03-28 15:21:46.392539	\N	\N	per_hire	\N	unpaid	[]	\N	\N	requirement	\N	[]	\N	[]	\N
5	11	MediLink Health	Aamir Hussain	aamir@medilink.pk	0333-9990000	Backend Python Developer	\N	\N	\N	3	Full-time	Hybrid	Islamabad	2	5	Bachelor's	\N	["Python", "Django", "PostgreSQL", "REST APIs"]	[]	[]	150000	280000	f	\N	Developing backend services for our telemedicine platform.	\N	\N	\N	submitted	normal	\N	\N	\N	2026-03-28 15:21:46.395647	2026-03-28 15:21:46.395647	\N	\N	per_hire	\N	unpaid	[]	\N	\N	requirement	\N	[]	\N	[]	\N
6	12	BuildPro Construction	Maryam Khan	maryam@buildpro.pk	0302-1112233	Safety Engineer	\N	\N	\N	2	Full-time	On-site	Rawalpindi	3	6	Bachelor's	\N	["Safety Management", "OSHA", "Risk Assessment"]	[]	[]	120000	200000	f	\N	Need safety engineers for our construction sites in Islamabad/Rawalpindi.	\N	\N	\N	approved	normal	\N	\N	\N	2026-03-28 15:21:46.398596	2026-03-30 09:20:04.31	\N	\N	per_hire	\N	unpaid	[]	\N	\N	screening	\N	[]	\N	[]	\N
1	\N	TestPayCo	Updated Contact	\N	\N	Payment Test Role	\N	\N	\N	1	Full-time	On-site	\N	\N	\N	\N	\N	[]	[]	[]	\N	\N	f	\N	\N	\N	\N	\N	submitted	normal	\N	\N	\N	2026-03-26 10:21:55.09547	2026-03-30 09:20:56.173	Standard recruitment terms. 30-day guarantee.	8.33	percentage	1-month salary equivalent	partial	[{"date": "2026-03-26", "notes": "First installment", "amount": 25000, "method": "bank_transfer", "reference": "TXN-12345"}, {"date": "2026-03-27", "notes": "Second installment", "amount": 25000, "method": "cheque", "reference": "CHQ-789"}]	professional	\N	screening	\N	[]	\N	[]	\N
7	14	Test Co	Test	test@test.com	1234	Test Developer	Engineering	IT & Software	Frontend	1	Full-time	On-site	Lahore	2	5	Bachelor's Degree	BS CS	["React", "TypeScript"]	[]	[]	100000	200000	f	\N	Test description	\N	\N	\N	submitted	normal	\N	\N	Test	2026-03-30 10:59:08.486131	2026-04-09 12:17:15.075	\N	\N	per_hire	\N	unpaid	[]	\N	\N	requirement	\N	[1]	\N	[]	\N
12	12	BuildPro Construction	Maryam Khan	\N	\N	Test Job TC	\N	\N	\N	1	Full-time	On-site	\N	\N	\N	\N	\N	[]	[]	[]	\N	\N	f	\N	\N	\N	\N	\N	submitted	normal	\N	\N	Admin User	2026-05-02 20:23:17.140561	2026-05-02 20:23:17.140561	\N	\N	per_hire	\N	unpaid	[]	\N	\N	requirement	\N	[]	1	[2]	\N
\.


--
-- Data for Name: employers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.employers (id, employer_name, email, phone, designation, company_name, industry, company_size, website, location, about_company, is_active, created_at, updated_at, password_hash, email_verified, phone_verified, employer_status, services_received) FROM stdin;
2	Sarah Ahmed	sarah@globalfinance.com	+92 321 9876543	HR Director	Global Finance Ltd	Finance	201-500	https://globalfinance.com	Karachi, Pakistan	A leading financial services company providing investment banking, wealth management, and advisory services across South Asia.	t	2026-03-26 08:45:46.919837	2026-03-26 08:45:46.919837	\N	f	f	Lead	0
3	Omar Malik	omar@healthplus.pk	+92 333 5556677	CEO	HealthPlus Medical	Healthcare	501-1000	\N	Islamabad, Pakistan	HealthPlus Medical is a chain of hospitals and clinics providing affordable healthcare across Pakistan with a focus on preventive medicine and digital health solutions.	t	2026-03-26 08:45:46.960451	2026-03-26 08:45:46.960451	\N	f	f	Lead	0
4	Test Employer	test@example.com		VP of Engineering	Test Corp						t	2026-03-26 08:47:23.038614	2026-03-26 08:47:37.878	\N	f	f	Lead	0
6	Zain Test Corp	zaintest@employer.com	+92-321-9999999	\N	Zain Industries	\N	\N	\N	\N	\N	t	2026-03-27 19:18:02.153015	2026-03-27 19:18:02.153015	$2b$10$97dQw.x4KOQkiLyyvLmkPufpaBBP50DrMJij1Br6.gOYjkK33Y8BS	f	f	Lead	0
7	Ali Raza	ali.raza@techvista.pk	0321-1111222	CTO	TechVista Solutions	Information Technology	51-200	https://techvista.pk	Islamabad	Leading software development company specializing in enterprise web and mobile applications. We serve clients across Pakistan, Middle East, and Europe.	t	2026-03-28 15:21:45.770483	2026-03-28 15:21:45.770483	$2b$10$eYl1oZdofxqzPWWWQpJblOd/ct1YKOuWGI6AVtIYQCer0OKn2ZTyK	f	f	Lead	0
8	Sarah Ahmed	sarah@nexgen.com.pk	0300-3334444	CEO	NexGen Digital	Digital Marketing	11-50	https://nexgen.com.pk	Lahore	Full-service digital marketing agency helping businesses grow their online presence through SEO, social media, and performance marketing.	t	2026-03-28 15:21:45.851191	2026-03-28 15:21:45.851191	$2b$10$MN3.SZ732TdhnYKggSuHYOKhUvYYajn0iyzdz1HW8JTfetFlMzQrS	f	f	Lead	0
9	Omar Farooq	omar@payfast.pk	0345-5556666	VP Engineering	PayFast Technologies	FinTech	201-500	https://payfast.pk	Karachi	Pakistan's fastest-growing fintech startup building the next generation of digital payment solutions.	t	2026-03-28 15:21:45.932821	2026-03-28 15:21:45.932821	$2b$10$exZjiogPzzya.BEyCU4zneA.ffqMWWcPeVG2fSr5BZWAB50RFPYh6	f	f	Lead	0
10	Hina Bashir	hina@greenergy.pk	0311-7778888	HR Director	Greenergy Pakistan	Energy/Engineering	201-500	https://greenergy.pk	Lahore	Renewable energy company focused on solar and wind power installations across Pakistan.	t	2026-03-28 15:21:46.015619	2026-03-28 15:21:46.015619	$2b$10$1AuEDxxdtaQvmkLDCsm8OuTSi8gQN95fy6h/BbtYJGG8Wvvu8Wz6a	f	f	Lead	0
11	Aamir Hussain	aamir@medilink.pk	0333-9990000	Founder	MediLink Health	Healthcare Technology	51-200	https://medilink.pk	Islamabad	Health-tech startup digitizing healthcare in Pakistan with telemedicine, e-prescriptions, and hospital management systems.	t	2026-03-28 15:21:46.097946	2026-03-28 15:21:46.097946	$2b$10$XlZcBofIX925rXa38TKlAebLn7ZdG0Bs3GOnSR9k4OX13i57WabBa	f	f	Lead	0
12	Maryam Khan	maryam@buildpro.pk	0302-1112233	Managing Director	BuildPro Construction	Construction/Engineering	501-1000	https://buildpro.pk	Rawalpindi	One of Pakistan's top construction and civil engineering firms with projects worth PKR 10B+ completed.	t	2026-03-28 15:21:46.179429	2026-03-28 15:21:46.179429	$2b$10$NTJoZDuO0hXxHjYtUqAgNOiwF91I4BSinMTzMFshn.ojz5REyVUSy	f	f	Lead	0
13	Danish Malik	danish@logixerp.pk	0346-4445566	Co-Founder	Logix ERP Solutions	Enterprise Software	51-200	https://logixerp.pk	Lahore	ERP solutions provider for Pakistani manufacturing and retail sectors. SAP and Oracle partner.	t	2026-03-28 15:21:46.261024	2026-03-28 15:21:46.261024	$2b$10$FyTqI6Sx5cKMvlF3XLfKK.YoaMTpMGGW/UWEQVdgMTHPJVQeXlNBO	f	f	Lead	0
14	Amna Shah	amna@eduvault.pk	0315-7778899	COO	EduVault	EdTech	11-50	https://eduvault.pk	Islamabad	EdTech startup providing online learning solutions for K-12 and professional development in Pakistan.	t	2026-03-28 15:21:46.345404	2026-03-30 10:21:08.34	$2b$10$q1HfaC.aUsYSutPt4c83du211jWpcdKBesMPZ4HC8vUQlLFBLkJoi	f	f	Lead	0
1	Ali Khan	ali@techcorp.com	+92 300 1234567	CTO	TechCorp Pakistan	Technology	51-200	https://techcorp.pk	Lahore, Pakistan	Leading technology company in Pakistan specializing in AI and machine learning solutions.	t	2026-03-26 08:45:36.281938	2026-03-26 08:45:36.281938	\N	t	f	Lead	0
5	Test Employer	test.employer@example.com	+92-300-1234567	\N	Test Corp	\N	\N	\N	\N	\N	t	2026-03-27 19:16:29.439401	2026-04-21 10:58:52.525	$2b$10$7tXbH1Ngx6s2kIMkGqm95.qyfllpDY.NUO/QsOTKEwaCDEWLjk6P.	f	f	Lead	0
\.


--
-- Data for Name: interview_evaluations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.interview_evaluations (id, candidate_id, job_id, application_id, interview_date, interview_round, interview_type, interviewer_name, general_notes, profile_insights, skills_evaluation, other_evaluation, red_flags, red_flag_other, overall_rating, final_decision, created_at, updated_at, candidate_skills_evaluation) FROM stdin;
1	40	18	\N	2026-03-22	1	physical	Test Interviewer	\N	{"whenCanJoin": "", "areasOfStrength": "", "lastDrawnSalary": "", "currentJobStatus": "No Experience", "salaryExpectation": "", "areasOfImprovement": ""}	[]	[{"area": "Knowledge", "rating": "good", "remarks": ""}, {"area": "Communication", "rating": "", "remarks": ""}, {"area": "Experience Fit", "rating": "", "remarks": ""}, {"area": "Attitude", "rating": "", "remarks": ""}, {"area": "Aptitude", "rating": "", "remarks": ""}]	["Poor Communication"]	\N	good	recommended	2026-03-22 21:12:37.810402	2026-03-22 21:12:37.810402	[]
2	4	3	\N	2026-03-22	1	online	Abdu	\N	{"whenCanJoin": "2 months", "areasOfStrength": "System Architecture, Technical Leadership, Problem Solving", "lastDrawnSalary": "90000", "currentJobStatus": "Not Currently Employed", "salaryExpectation": "400000", "areasOfImprovement": "Public Speaking, Mobile Development"}	[{"skill": "Node.js", "rating": "average", "remarks": ""}, {"skill": "Express.js", "rating": "good", "remarks": ""}, {"skill": "PostgreSQL", "rating": "excellent", "remarks": ""}, {"skill": "MongoDB", "rating": "strong", "remarks": ""}, {"skill": "REST APIs", "rating": "", "remarks": ""}]	[{"area": "Knowledge", "rating": "good", "remarks": ""}, {"area": "Communication", "rating": "", "remarks": ""}, {"area": "Experience Fit", "rating": "", "remarks": ""}, {"area": "Attitude", "rating": "excellent", "remarks": ""}, {"area": "Aptitude", "rating": "good", "remarks": ""}]	["Poor Communication", "Low Confidence", "Other", "Not Relevant"]	\N	excellent	\N	2026-03-22 21:17:30.632335	2026-03-22 21:17:30.632335	[]
3	40	18	\N	2026-03-26	2	physical	John Smith	\N	{"whenCanJoin": "", "areasOfStrength": "", "lastDrawnSalary": "", "currentJobStatus": "No Experience", "salaryExpectation": "", "areasOfImprovement": ""}	[]	[{"area": "Communication Skills", "rating": "", "remarks": ""}, {"area": "Problem Solving", "rating": "", "remarks": ""}, {"area": "Cultural Fit", "rating": "", "remarks": ""}, {"area": "Leadership Potential", "rating": "", "remarks": ""}, {"area": "Team Collaboration", "rating": "", "remarks": ""}]	[]	\N	strong	recommended	2026-03-26 09:18:32.647352	2026-03-26 09:18:32.647352	[]
4	40	18	\N	2026-03-28	3	physical	Test Interviewer	\N	{"whenCanJoin": "", "areasOfStrength": "", "lastDrawnSalary": "", "currentJobStatus": "No Experience", "salaryExpectation": "", "areasOfImprovement": ""}	[]	[{"area": "Communication Skills", "rating": "", "remarks": ""}, {"area": "Problem Solving", "rating": "", "remarks": ""}, {"area": "Cultural Fit", "rating": "", "remarks": ""}, {"area": "Leadership Potential", "rating": "", "remarks": ""}, {"area": "Team Collaboration", "rating": "", "remarks": ""}]	[]	\N	\N	\N	2026-03-28 14:15:37.282395	2026-03-28 14:15:37.282395	[]
5	1	1	\N	2026-03-28	1	physical	Admin User	Great candidate	{"currentJobStatus": "employed"}	[{"skill": "React", "rating": "strong", "remarks": "excellent"}]	[{"area": "Communication", "rating": "good", "remarks": "clear"}]	[]	\N	strong	recommended	2026-03-28 14:55:43.434938	2026-03-28 14:55:43.434938	[]
6	1	1	\N	2026-03-28	1	physical	Admin	Great	{}	[]	[]	[]	\N	strong	recommended	2026-03-28 14:55:57.100479	2026-03-28 14:55:57.100479	[]
7	40	18	\N	2026-03-28	4	physical	Test Evaluator	\N	{"whenCanJoin": "", "areasOfStrength": "", "lastDrawnSalary": "", "currentJobStatus": "No Experience", "salaryExpectation": "", "areasOfImprovement": ""}	[]	[{"area": "Communication Skills", "rating": "", "remarks": ""}, {"area": "Problem Solving", "rating": "", "remarks": ""}, {"area": "Cultural Fit", "rating": "", "remarks": ""}, {"area": "Leadership Potential", "rating": "", "remarks": ""}, {"area": "Team Collaboration", "rating": "", "remarks": ""}]	[]	\N	\N	\N	2026-03-28 14:57:57.347948	2026-03-28 14:57:57.347948	[]
8	1	1	\N	2026-03-30	1	physical	Test Admin	Test evaluation	{"currentJobStatus": "Employed"}	[{"skill": "React", "rating": "strong", "remarks": "Good"}]	[{"area": "Communication", "rating": "good", "remarks": ""}]	[]	\N	strong	recommended	2026-03-30 06:30:44.377028	2026-03-30 06:30:44.377028	[]
9	40	18	\N	2026-03-30	5	physical	Admin Interviewer	\N	{"whenCanJoin": "", "areasOfStrength": "", "lastDrawnSalary": "", "currentJobStatus": "No Experience", "salaryExpectation": "", "areasOfImprovement": ""}	[]	[{"area": "Communication Skills", "rating": "", "remarks": ""}, {"area": "Problem Solving", "rating": "", "remarks": ""}, {"area": "Cultural Fit", "rating": "", "remarks": ""}, {"area": "Leadership Potential", "rating": "", "remarks": ""}, {"area": "Team Collaboration", "rating": "", "remarks": ""}]	[]	\N	\N	\N	2026-03-30 08:47:10.600491	2026-03-30 08:47:10.600491	[]
\.


--
-- Data for Name: interview_schedules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.interview_schedules (id, job_id, candidate_id, application_id, interview_date, interview_time, interview_link, status, interviewer_id, interviewer_name, notes, last_email_sent_at, created_at, updated_at, round_number, round_label) FROM stdin;
1	4	47	41	2026-04-21	10:30	https://meet.google.com/test-abc	scheduled	1	Admin User	\N	\N	2026-04-20 12:46:19.364648	2026-04-20 12:46:32.401	1	\N
2	4	51	36	2026-04-23	10:30	https://meet.google.com/abc-defg-hij	scheduled	\N	\N	\N	\N	2026-04-21 10:46:28.357858	2026-04-21 10:49:19.342	1	\N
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
21	1	1	applied	I am very interested in this role and believe my skills are a great match.	2026-03-21 16:15:07.747448	\N	\N	2026-03-27 18:26:38.201
22	40	18	screening	\N	2026-03-22 21:11:56.161242	\N	\N	2026-03-27 18:28:07.507
23	41	4	shortlisted	\N	2026-03-28 15:21:46.402988	\N	\N	2026-03-28 15:21:46.402988
24	41	3	applied	\N	2026-03-28 15:21:46.406459	\N	\N	2026-03-28 15:21:46.406459
25	42	14	interview	\N	2026-03-28 15:21:46.409294	\N	\N	2026-03-28 15:21:46.409294
26	42	8	applied	\N	2026-03-28 15:21:46.412218	\N	\N	2026-03-28 15:21:46.412218
27	43	5	shortlisted	\N	2026-03-28 15:21:46.415055	\N	\N	2026-03-28 15:21:46.415055
28	44	11	interview	\N	2026-03-28 15:21:46.418174	\N	\N	2026-03-28 15:21:46.418174
29	45	9	applied	\N	2026-03-28 15:21:46.421364	\N	\N	2026-03-28 15:21:46.421364
30	46	12	offered	\N	2026-03-28 15:21:46.424645	\N	\N	2026-03-28 15:21:46.424645
31	46	4	applied	\N	2026-03-28 15:21:46.427524	\N	\N	2026-03-28 15:21:46.427524
32	47	13	applied	\N	2026-03-28 15:21:46.43055	\N	\N	2026-03-28 15:21:46.43055
33	48	15	applied	\N	2026-03-28 15:21:46.433651	\N	\N	2026-03-28 15:21:46.433651
34	49	2	screening	\N	2026-03-28 15:21:46.436636	\N	\N	2026-03-28 15:21:46.436636
35	50	6	applied	\N	2026-03-28 15:21:46.438937	\N	\N	2026-03-28 15:21:46.438937
36	51	4	applied	\N	2026-03-28 15:21:46.441976	\N	\N	2026-03-28 15:21:46.441976
37	52	3	screening	\N	2026-03-28 15:21:46.444949	\N	\N	2026-03-28 15:21:46.444949
38	41	8	applied	\N	2026-03-28 15:21:46.447891	\N	\N	2026-03-28 15:21:46.447891
39	43	11	applied	\N	2026-03-28 15:21:46.450317	\N	\N	2026-03-28 15:21:46.450317
40	44	12	applied	\N	2026-03-28 15:21:46.453189	\N	\N	2026-03-28 15:21:46.453189
41	47	4	applied	\N	2026-03-28 15:21:46.455928	\N	\N	2026-03-28 15:21:46.455928
42	49	8	applied	\N	2026-03-28 15:21:46.458203	\N	\N	2026-03-28 15:21:46.458203
43	1	1	pending	\N	2026-04-07 10:41:23.335819	\N	\N	2026-04-07 10:41:23.335819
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
-- Data for Name: lead_call_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lead_call_logs (id, lead_id, call_date, duration, contact_person, outcome, notes, next_call_date, next_call_notes, called_by, created_at) FROM stdin;
\.


--
-- Data for Name: lead_requirements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lead_requirements (id, lead_id, sr_no, required_staff, number_of_staff, urgency, type_of_job, location, package_preferences, created_at) FROM stdin;
1	3	1	Software Engineers	3	High	Onsite	Karachi	80k-120k PKR	2026-04-04 08:14:32.371661
2	3	2	QA Engineers	2	Medium	Remote	\N	\N	2026-04-04 08:14:52.097188
3	4	1	Software Engineers	3	High	Onsite	Lahore	80k-120k PKR	2026-04-04 08:17:34.605145
\.


--
-- Data for Name: lead_responsible_persons; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.lead_responsible_persons (id, name, created_at) FROM stdin;
1	Ahmed Khan	2026-04-04 08:07:29.991197
\.


--
-- Data for Name: leads; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leads (id, name, company_name, city, phone, email, status, source, note, required_staff, number_of_staff, created_at, updated_at, responsible_person, initial_requirements, is_irrelevant, assigned_admin_user_id, assigned_at, company_address) FROM stdin;
8	Smoke Test	\N	\N	(unknown)	smoke@test.com	New	Website Chat	Auto-captured from webchat chat. First message: Hi from smoke test	\N	\N	2026-04-25 08:20:44.465413	2026-04-25 08:20:44.465413	\N	\N	f	\N	\N	\N
9	Ahmed Khan	Acme Logistics	Lahore	0300-1234567	ahmed@acme.test	New	Hero — test	Website popup inquiry from /for-employers.\nA representative should call to collect requirements.	\N	\N	2026-04-28 09:44:13.450211	2026-04-28 09:44:13.450211	\N	\N	f	\N	\N	\N
10	R1	R1 Co	\N	03001234567	\N	New	Website Popup	Website popup inquiry.\nA representative should call to collect requirements.	\N	\N	2026-04-28 09:44:13.892099	2026-04-28 09:44:13.892099	\N	\N	f	\N	\N	\N
11	R2	R2 Co	\N	03001234567	\N	New	Website Popup	Website popup inquiry.\nA representative should call to collect requirements.	\N	\N	2026-04-28 09:44:13.932834	2026-04-28 09:44:13.932834	\N	\N	f	\N	\N	\N
12	Sara Khan	Khan Industries	\N	0301-2233445	\N	New	Hero — Submit Your Hiring Need	Website popup inquiry from /for-employers.\nA representative should call to collect requirements.	\N	\N	2026-04-28 09:45:39.33086	2026-04-28 09:45:39.33086	\N	\N	f	\N	\N	\N
13	Mobile User	MobiCo	\N	03001112222	\N	New	6-Step Procedure	Website popup inquiry from /for-employers.\nA representative should call to collect requirements.	\N	\N	2026-04-28 09:46:27.456568	2026-04-28 09:46:27.456568	\N	\N	f	\N	\N	\N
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
14	Information Technology	2026-03-28 15:21:44.652134
16	Digital Marketing	2026-03-28 15:21:45.015417
17	Business & Management	2026-03-28 15:21:45.091736
18	Finance & Accounting	2026-03-28 15:21:45.165158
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
45	14	Frontend Development	2026-03-28 15:21:44.687317
46	14	Backend Development	2026-03-28 15:21:44.823351
47	14	Mobile Development	2026-03-28 15:21:44.870595
48	14	DevOps & Cloud	2026-03-28 15:21:44.889091
49	14	Database	2026-03-28 15:21:44.919553
50	14	AI & Machine Learning	2026-03-28 15:21:44.942832
51	14	Quality Assurance	2026-03-28 15:21:44.968047
52	14	Cybersecurity	2026-03-28 15:21:44.992232
53	16	SEO & Content	2026-03-28 15:21:45.017965
54	16	Social Media	2026-03-28 15:21:45.03976
55	16	Paid Advertising	2026-03-28 15:21:45.057058
56	16	Email Marketing	2026-03-28 15:21:45.075897
57	17	Project Management	2026-03-28 15:21:45.094082
58	17	Business Analysis	2026-03-28 15:21:45.115477
59	17	Sales & BD	2026-03-28 15:21:45.132627
60	17	Human Resources	2026-03-28 15:21:45.149976
61	18	Accounting	2026-03-28 15:21:45.168035
62	18	Financial Analysis	2026-03-28 15:21:45.189459
\.


--
-- Data for Name: master_skills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.master_skills (id, category_id, subcategory_id, name, created_at) FROM stdin;
341	14	45	React	2026-03-28 15:21:44.69164
342	14	45	Angular	2026-03-28 15:21:44.695954
343	14	45	Vue.js	2026-03-28 15:21:44.698594
344	14	45	Next.js	2026-03-28 15:21:44.701292
345	14	45	TypeScript	2026-03-28 15:21:44.703898
346	14	45	HTML/CSS	2026-03-28 15:21:44.808477
347	14	45	Tailwind CSS	2026-03-28 15:21:44.81214
348	14	45	jQuery	2026-03-28 15:21:44.814807
349	14	45	Bootstrap	2026-03-28 15:21:44.81703
350	14	45	Svelte	2026-03-28 15:21:44.819496
351	14	46	Node.js	2026-03-28 15:21:44.826505
352	14	46	Python	2026-03-28 15:21:44.830682
353	14	46	Java	2026-03-28 15:21:44.833784
354	14	46	PHP	2026-03-28 15:21:44.83691
355	14	46	C#	2026-03-28 15:21:44.843011
356	14	46	.NET	2026-03-28 15:21:44.846312
357	14	46	Go	2026-03-28 15:21:44.848865
358	14	46	Ruby on Rails	2026-03-28 15:21:44.853502
359	14	46	Express.js	2026-03-28 15:21:44.856703
360	14	46	NestJS	2026-03-28 15:21:44.859721
361	14	46	Django	2026-03-28 15:21:44.862916
362	14	46	Laravel	2026-03-28 15:21:44.86532
363	14	46	Spring Boot	2026-03-28 15:21:44.867486
364	14	47	React Native	2026-03-28 15:21:44.873306
365	14	47	Flutter	2026-03-28 15:21:44.875627
366	14	47	Swift	2026-03-28 15:21:44.878004
367	14	47	Kotlin	2026-03-28 15:21:44.880205
368	14	47	Dart	2026-03-28 15:21:44.88283
369	14	47	Ionic	2026-03-28 15:21:44.885016
370	14	47	Xamarin	2026-03-28 15:21:44.887112
371	14	48	AWS	2026-03-28 15:21:44.891625
372	14	48	Azure	2026-03-28 15:21:44.893554
373	14	48	GCP	2026-03-28 15:21:44.896106
374	14	48	Docker	2026-03-28 15:21:44.898371
375	14	48	Kubernetes	2026-03-28 15:21:44.900738
376	14	48	Jenkins	2026-03-28 15:21:44.903622
377	14	48	Terraform	2026-03-28 15:21:44.906187
378	14	48	CI/CD	2026-03-28 15:21:44.908306
379	14	48	Linux Administration	2026-03-28 15:21:44.911091
380	14	48	Nginx	2026-03-28 15:21:44.917118
381	14	49	PostgreSQL	2026-03-28 15:21:44.921984
382	14	49	MySQL	2026-03-28 15:21:44.924382
383	14	49	MongoDB	2026-03-28 15:21:44.926161
384	14	49	Redis	2026-03-28 15:21:44.928641
385	14	49	SQL Server	2026-03-28 15:21:44.93102
386	14	49	Oracle DB	2026-03-28 15:21:44.933524
387	14	49	Firebase	2026-03-28 15:21:44.936048
388	14	49	DynamoDB	2026-03-28 15:21:44.93811
389	14	49	Elasticsearch	2026-03-28 15:21:44.940377
390	14	50	TensorFlow	2026-03-28 15:21:44.945544
391	14	50	PyTorch	2026-03-28 15:21:44.948091
392	14	50	Scikit-learn	2026-03-28 15:21:44.950107
393	14	50	NLP	2026-03-28 15:21:44.952974
394	14	50	Computer Vision	2026-03-28 15:21:44.955411
395	14	50	Deep Learning	2026-03-28 15:21:44.957966
396	14	50	OpenAI API	2026-03-28 15:21:44.959994
397	14	50	LangChain	2026-03-28 15:21:44.962301
398	14	50	Data Analysis	2026-03-28 15:21:44.96518
399	14	51	Selenium	2026-03-28 15:21:44.970273
400	14	51	Cypress	2026-03-28 15:21:44.973277
401	14	51	Jest	2026-03-28 15:21:44.975996
402	14	51	Playwright	2026-03-28 15:21:44.977789
403	14	51	Manual Testing	2026-03-28 15:21:44.980159
404	14	51	API Testing	2026-03-28 15:21:44.985987
405	14	51	Performance Testing	2026-03-28 15:21:44.987835
406	14	51	Test Automation	2026-03-28 15:21:44.989745
407	14	52	Penetration Testing	2026-03-28 15:21:44.99441
408	14	52	Network Security	2026-03-28 15:21:45.000358
409	14	52	SIEM	2026-03-28 15:21:45.002892
410	14	52	Ethical Hacking	2026-03-28 15:21:45.00532
411	14	52	Compliance (ISO 27001)	2026-03-28 15:21:45.007317
412	14	52	Firewalls	2026-03-28 15:21:45.009491
413	14	52	Vulnerability Assessment	2026-03-28 15:21:45.012006
414	16	53	SEO Strategy	2026-03-28 15:21:45.019866
415	16	53	Content Writing	2026-03-28 15:21:45.021926
416	16	53	Copywriting	2026-03-28 15:21:45.024407
417	16	53	Blog Management	2026-03-28 15:21:45.030243
418	16	53	Keyword Research	2026-03-28 15:21:45.032663
419	16	53	Google Analytics	2026-03-28 15:21:45.035144
420	16	53	Technical SEO	2026-03-28 15:21:45.037535
421	16	54	Facebook Ads	2026-03-28 15:21:45.041715
422	16	54	Instagram Marketing	2026-03-28 15:21:45.044198
423	16	54	LinkedIn Marketing	2026-03-28 15:21:45.046479
424	16	54	TikTok Marketing	2026-03-28 15:21:45.048577
425	16	54	Social Media Strategy	2026-03-28 15:21:45.051347
426	16	54	Community Management	2026-03-28 15:21:45.053727
427	16	55	Google Ads	2026-03-28 15:21:45.059657
428	16	55	PPC Management	2026-03-28 15:21:45.062273
429	16	55	Display Advertising	2026-03-28 15:21:45.06546
430	16	55	Programmatic Ads	2026-03-28 15:21:45.068049
431	16	55	Retargeting	2026-03-28 15:21:45.070573
432	16	55	Campaign Optimization	2026-03-28 15:21:45.072986
433	16	56	Mailchimp	2026-03-28 15:21:45.077901
434	16	56	HubSpot	2026-03-28 15:21:45.080375
435	16	56	Email Automation	2026-03-28 15:21:45.082662
436	16	56	Newsletter Design	2026-03-28 15:21:45.085011
437	16	56	A/B Testing	2026-03-28 15:21:45.086857
438	16	56	Drip Campaigns	2026-03-28 15:21:45.089586
439	17	57	Agile/Scrum	2026-03-28 15:21:45.09643
440	17	57	JIRA	2026-03-28 15:21:45.098736
441	17	57	Trello	2026-03-28 15:21:45.101081
442	17	57	Risk Management	2026-03-28 15:21:45.103388
443	17	57	Stakeholder Management	2026-03-28 15:21:45.105957
444	17	57	PMP	2026-03-28 15:21:45.108516
445	17	57	Kanban	2026-03-28 15:21:45.110908
446	17	57	Resource Planning	2026-03-28 15:21:45.113118
447	17	58	Requirements Gathering	2026-03-28 15:21:45.117818
448	17	58	Process Mapping	2026-03-28 15:21:45.120319
449	17	58	Data Modeling	2026-03-28 15:21:45.123019
450	17	58	SWOT Analysis	2026-03-28 15:21:45.125527
451	17	58	Gap Analysis	2026-03-28 15:21:45.128247
452	17	58	Business Process Improvement	2026-03-28 15:21:45.130636
453	17	59	B2B Sales	2026-03-28 15:21:45.134624
454	17	59	Lead Generation	2026-03-28 15:21:45.137223
455	17	59	CRM (Salesforce)	2026-03-28 15:21:45.140068
456	17	59	Negotiation	2026-03-28 15:21:45.142755
457	17	59	Client Relationship Management	2026-03-28 15:21:45.145308
458	17	59	Proposal Writing	2026-03-28 15:21:45.147716
459	17	60	Talent Acquisition	2026-03-28 15:21:45.151786
460	17	60	Employee Engagement	2026-03-28 15:21:45.153498
461	17	60	Performance Management	2026-03-28 15:21:45.155946
462	17	60	HR Analytics	2026-03-28 15:21:45.158397
463	17	60	Payroll Management	2026-03-28 15:21:45.160838
464	17	60	Labor Law Compliance	2026-03-28 15:21:45.162769
465	18	61	Financial Reporting	2026-03-28 15:21:45.170552
466	18	61	Bookkeeping	2026-03-28 15:21:45.173037
467	18	61	Tax Filing	2026-03-28 15:21:45.175283
468	18	61	Auditing	2026-03-28 15:21:45.177556
469	18	61	QuickBooks	2026-03-28 15:21:45.179901
470	18	61	SAP	2026-03-28 15:21:45.182247
471	18	61	Tally	2026-03-28 15:21:45.18454
472	18	61	IFRS	2026-03-28 15:21:45.187037
473	18	62	Financial Modeling	2026-03-28 15:21:45.192322
474	18	62	Budgeting	2026-03-28 15:21:45.194843
475	18	62	Forecasting	2026-03-28 15:21:45.197467
476	18	62	Investment Analysis	2026-03-28 15:21:45.200043
477	18	62	Risk Assessment	2026-03-28 15:21:45.20246
478	18	62	Valuation	2026-03-28 15:21:45.204409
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
5	41	success	Application Shortlisted	Your application for Senior Full-Stack Developer has been shortlisted!	f	2026-03-28 15:21:46.460997
6	41	info	Profile Viewed	Your profile was viewed by TechVista Solutions recruiter.	f	2026-03-28 15:21:46.464506
7	42	info	Interview Scheduled	Your interview for DevOps Engineer at MediLink Health has been scheduled for next week.	f	2026-03-28 15:21:46.466861
8	43	success	Application Received	Your application for EdTech Product Designer at EduVault has been received.	f	2026-03-28 15:21:46.469544
9	46	success	Job Offer!	Congratulations! You've received an offer for Machine Learning Engineer at MediLink Health.	f	2026-03-28 15:21:46.472129
10	1	application	Application Submitted	Your application for "Senior Full-Stack Developer" at Systems Limited has been submitted successfully.	f	2026-04-07 10:41:23.50189
\.


--
-- Data for Name: policy_documents; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.policy_documents (id, title, content, category, is_active, sort_order, created_at, updated_at) FROM stdin;
1	Sample Terms & Conditions	1. This is a test policy.\n2. All parties must agree.\n* Payment due within 30 days.\n* Refunds processed within 7 days.	terms	t	0	2026-04-09 12:17:07.266669	2026-04-09 12:17:07.266669
\.


--
-- Data for Name: proposal_comments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.proposal_comments (id, requirement_id, name, comment, status, created_at) FROM stdin;
1	1	Ali Khan	This looks like a great opportunity. When can we discuss the role requirements in more detail?	approved	2026-03-30 08:43:13.912592
2	1	Test User	Great job listing, very clear requirements	approved	2026-03-30 08:44:18.629743
\.


--
-- Data for Name: published_jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.published_jobs (id, title, company, location, salary_min, salary_max, job_type, work_mode, industry, experience_level, required_experience_years, required_education, required_skills, description, status, posted_by, created_at, salary_negotiable, job_category, job_subcategory, number_of_positions, experience_min, experience_max, required_degree, optional_certifications, required_certifications, required_subjects, job_overview, responsibilities, requirements, benefits, notes, application_deadline, assigned_recruiter_id, created_by_id, last_updated_by_id, updated_at, visibility, auto_close_on_deadline, employer_id, department, joining_date, slug) FROM stdin;
11	Business Analyst	Habib Bank Limited	Karachi	120000	200000	Full-time	On-site	Banking & Finance	Mid	2	Bachelor	["Requirements Gathering", "SQL", "Documentation", "Stakeholder Management", "Agile"]	About the Role:\nHabib Bank Limited (HBL), Pakistan's largest private bank, is hiring a Business Analyst to bridge the gap between business needs and technology solutions.\n\nResponsibilities:\n• Gather and document business requirements from stakeholders across departments\n• Create detailed functional specifications, process flow diagrams, and use cases\n• Analyze data trends and prepare reports for senior management\n• Facilitate workshops and meetings with business and IT teams\n• Support UAT (User Acceptance Testing) and manage change requests\n• Identify process improvement opportunities and recommend solutions\n\nRequirements:\n• 3+ years of business analysis experience, preferably in banking/finance\n• Proficiency in tools like Jira, Confluence, Visio, and Excel\n• Strong understanding of banking products (retail, corporate, digital)\n• Excellent verbal and written communication skills\n• MBA or BBA from a reputable institution preferred\n\nBenefits:\n• PKR 120K–200K/month\n• On-site at HBL Head Office, Karachi\n• Comprehensive medical coverage for family\n• Annual bonuses (2-3 months salary)\n• Subsidized car financing\n• Provident fund and gratuity	active	HBL Human Resources	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	business-analyst
14	Digital Marketing Specialist	Daraz Pakistan	Lahore	80000	150000	Full-time	Hybrid	Social Media Marketing	Mid	2	Bachelor	["SEO", "SEM", "Google Analytics", "Social Media", "Content Marketing"]	About the Role:\nDaraz Pakistan (Alibaba Group) is looking for a Digital Marketing Specialist to drive growth across multiple digital channels for Pakistan's largest e-commerce platform.\n\nResponsibilities:\n• Plan and execute digital marketing campaigns across Google Ads, Meta, and TikTok\n• Manage SEO strategy and optimize website content for organic traffic growth\n• Analyze campaign performance using Google Analytics and internal dashboards\n• Create engaging content for social media (Instagram, Facebook, TikTok, YouTube)\n• Manage email marketing campaigns and marketing automation workflows\n• Collaborate with the creative team on ad creatives and landing pages\n\nRequirements:\n• 2+ years of digital marketing experience\n• Google Ads and Meta Blueprint certifications preferred\n• Strong analytical skills with experience in Google Analytics and Data Studio\n• Knowledge of SEO best practices and tools (Ahrefs, SEMrush)\n• Excellent English communication and copywriting skills\n\nBenefits:\n• PKR 80K–150K/month\n• On-site at Daraz Hub, Lahore\n• Alibaba Group employee benefits\n• Health and dental insurance\n• Employee shopping discounts (up to 40%)\n• Fast-track career growth in e-commerce	active	Daraz HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	digital-marketing-specialist
3	Backend Developer (Node.js)	Arbisoft	Lahore	130000	220000	Full-time	Hybrid	IT & Software Development	Mid	2	Bachelor	["Node.js", "Express.js", "PostgreSQL", "MongoDB", "REST APIs"]	About the Role:\nArbisoft is hiring a Backend Developer to work on our SaaS platform used by thousands of businesses globally.\n\nResponsibilities:\n• Design, develop, and maintain scalable RESTful APIs using Node.js and Express\n• Build and optimize PostgreSQL and MongoDB database schemas\n• Implement authentication, authorization, and security best practices\n• Create microservices architecture for high-traffic applications\n• Write automated tests and maintain 80%+ code coverage\n• Participate in system design discussions and architectural decisions\n\nRequirements:\n• 2+ years of backend development experience with Node.js\n• Proficiency in PostgreSQL, MongoDB, and Redis\n• Understanding of REST API design principles and best practices\n• Experience with Docker, message queues, and cloud platforms\n• Strong debugging and problem-solving skills\n\nBenefits:\n• PKR 130K–220K/month\n• Hybrid work model (3 days office, 2 days remote)\n• Health insurance coverage\n• Performance-based bonuses\n• Free gym membership\n• Sponsored certifications and training	active	Arbisoft HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	backend-developer-node-js
9	PHP Laravel Developer	Contour Software	Karachi	90000	160000	Full-time	On-site	IT & Software Development	Mid	2	Bachelor	["PHP", "Laravel", "MySQL", "REST APIs", "JavaScript"]	About the Role:\nContour Software is hiring a PHP Laravel Developer to build and maintain web applications for our portfolio of 40+ global software companies.\n\nResponsibilities:\n• Develop and maintain web applications using PHP 8 and Laravel framework\n• Build RESTful APIs and integrate with third-party services\n• Write clean, well-documented, and testable code\n• Optimize application performance and database queries\n• Participate in code reviews and contribute to coding standards\n• Work in an Agile/Scrum team with 2-week sprint cycles\n\nRequirements:\n• 2+ years of experience with PHP and Laravel\n• Strong knowledge of MySQL/PostgreSQL databases\n• Experience with Vue.js or React for frontend development\n• Understanding of OOP principles, design patterns, and SOLID\n• Familiarity with Git, Docker, and deployment workflows\n\nBenefits:\n• PKR 80K–150K/month\n• Hybrid work model\n• Medical and dental insurance\n• Quarterly bonuses based on company performance\n• Free meals and snacks at office\n• Annual team trips	active	Contour Software HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	php-laravel-developer
13	Python Developer	Programmers Force	Islamabad	110000	190000	Full-time	Remote	Data Science & AI	Mid	2	Bachelor	["Python", "Django", "FastAPI", "PostgreSQL", "REST APIs"]	About the Role:\nProgrammers Force is hiring a Python Developer to work on AI/ML-powered enterprise solutions for clients in the US, UK, and Middle East.\n\nResponsibilities:\n• Develop backend services and APIs using Python (Django/FastAPI)\n• Build and deploy machine learning pipelines and NLP models\n• Design and optimize database schemas (PostgreSQL, MongoDB)\n• Create data processing workflows using Celery and Apache Airflow\n• Write comprehensive documentation and technical specifications\n• Collaborate with data scientists and frontend developers\n\nRequirements:\n• 2+ years of Python development experience\n• Proficiency in Django or FastAPI frameworks\n• Experience with ML libraries (scikit-learn, TensorFlow, or PyTorch) is a plus\n• Strong SQL skills and experience with NoSQL databases\n• Familiarity with Docker, Git, and CI/CD pipelines\n\nBenefits:\n• PKR 120K–200K/month\n• Hybrid work model (Lahore office)\n• Complete medical insurance\n• Performance bonuses every quarter\n• Sponsored AWS/GCP certifications\n• Free daily lunch at office	active	PF Recruitment	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	python-developer
15	Junior Software Engineer	Dubizzle Labs	Lahore	60000	100000	Full-time	Hybrid	IT & Software Development	Junior	0	Bachelor	["JavaScript", "React", "Git", "Problem Solving", "CSS"]	About the Role:\nDubizzle Labs (OLX Group) is hiring Junior Software Engineers for their Lahore development center. Perfect for fresh graduates looking to kickstart their career.\n\nResponsibilities:\n• Write clean, maintainable code in JavaScript/TypeScript or Python\n• Develop features for web applications under senior developer guidance\n• Fix bugs and write unit tests to improve code quality\n• Participate in daily standups and sprint planning meetings\n• Learn and adopt best practices for software development\n• Contribute to code reviews and technical documentation\n\nRequirements:\n• 0-1 years of professional experience (fresh graduates welcome)\n• Bachelor's degree in Computer Science or Software Engineering\n• Basic knowledge of JavaScript, Python, or Java\n• Understanding of data structures, algorithms, and OOP concepts\n• Strong willingness to learn and grow\n• Good English communication skills\n\nBenefits:\n• PKR 60K–100K/month\n• On-site at Lahore office with modern workspace\n• Structured mentorship program with senior engineers\n• Health insurance from day one\n• Free snacks, coffee, and weekly team lunches\n• Clear promotion path with bi-annual reviews\n• Annual salary increments (15-25%)	active	Dubizzle Labs HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	junior-software-engineer
6	Data Scientist	Jazz	Islamabad	200000	320000	Full-time	Hybrid	Data Science & AI	Senior	3	Master	["Python", "Machine Learning", "SQL", "TensorFlow", "Data Analysis"]	About the Role:\nJazz (Pakistan's leading telecom) is seeking a Data Scientist to build ML models that drive business decisions for 75M+ subscribers.\n\nResponsibilities:\n• Build and deploy machine learning models for customer churn prediction, segmentation, and recommendation systems\n• Analyze large datasets (100M+ records) using Python, SQL, and Spark\n• Create data visualizations and dashboards for executive stakeholders\n• Develop A/B testing frameworks and analyze experiment results\n• Collaborate with product and engineering teams to implement data-driven features\n• Research and implement the latest ML techniques and algorithms\n\nRequirements:\n• 3+ years of experience in data science or machine learning\n• Proficiency in Python (NumPy, Pandas, Scikit-learn, TensorFlow/PyTorch)\n• Strong SQL skills and experience with big data technologies\n• Master's degree in Computer Science, Statistics, or related field preferred\n• Published research or Kaggle competition experience is a plus\n\nBenefits:\n• PKR 250K–400K/month\n• Hybrid work model\n• Jazz employee benefits (free SIM, data, and calls)\n• Annual international conference sponsorship\n• Health and life insurance\n• Company car allowance for senior staff	active	Jazz Talent Acquisition	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	data-scientist
7	UI/UX Designer	Netsol Technologies	Lahore	100000	180000	Full-time	On-site	UI/UX Design	Mid	2	Bachelor	["Figma", "Adobe XD", "User Research", "Prototyping", "CSS"]	About the Role:\nNetsol Technologies is hiring a UI/UX Designer to create beautiful, intuitive interfaces for our financial technology products used by global leasing companies.\n\nResponsibilities:\n• Design user interfaces for web and mobile applications using Figma\n• Conduct user research, create personas, and build user journey maps\n• Develop wireframes, prototypes, and high-fidelity mockups\n• Maintain and evolve the company design system\n• Collaborate with developers to ensure pixel-perfect implementation\n• Run usability testing sessions and iterate based on feedback\n\nRequirements:\n• 2+ years of UI/UX design experience\n• Expert-level proficiency in Figma, Sketch, or Adobe XD\n• Strong portfolio demonstrating web and mobile design work\n• Understanding of accessibility standards (WCAG) and responsive design\n• Knowledge of HTML/CSS basics is a plus\n\nBenefits:\n• PKR 100K–180K/month\n• Hybrid work at Lahore office\n• Health insurance\n• Creative workspace with latest equipment\n• Professional development courses (Coursera, Udemy)\n• Bi-annual design team retreats	active	Netsol HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	ui-ux-designer
16	Test QA Engineer	GetHired360	Islamabad	\N	\N	Full-time	On-site	\N	\N	\N	\N	[]		draft	\N	2026-03-20 20:29:05.604309	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	1	1	2026-03-20 20:29:05.604309	public	f	\N	\N	\N	test-qa-engineer
17	Senior React Developer	GetHired360	Islamabad	\N	\N	Full-time	On-site	\N	\N	\N	Bachelor's Degree	["React", "TypeScript"]	We need a skilled developer	draft	\N	2026-03-20 20:59:36.096614	t	IT & Software	\N	1	2	5	\N	[]	[]	[]	Looking for a senior React developer	Build frontend features	\N	\N	\N	2026-12-31 00:00:00	\N	1	1	2026-03-20 20:59:36.096614	public	f	\N	\N	\N	senior-react-developer
18	Test Rich Text Job	GetHired360	Islamabad, Pakistan	\N	\N	Full-time	On-site	\N	\N	\N	\N	[]	<p>Description heading</p><ul><li><p>First bullet point</p></li><li><p>Second bullet point</p></li></ul><p></p>	open	\N	2026-03-20 21:40:22.476058	f			1	\N	\N	\N	[]	[]	[]	<p><strong>This is a test overview</strong></p>	\N	\N	\N	<p><strong>Internal notes: confidential</strong></p>	\N	\N	1	1	2026-03-27 18:35:31.365	public	f	\N	\N	\N	test-rich-text-job
28	QA Automation Engineer	TechVista Solutions	Islamabad	150000	250000	Full-time	Remote	Information Technology	Mid-level	\N	Bachelor's	["Selenium", "Cypress", "Jest", "API Testing", "CI/CD"]	<p>Build and maintain test automation frameworks for our client projects. Write end-to-end, integration, and unit tests. Integrate testing into CI/CD pipelines.</p>	active	Admin	2026-03-28 15:21:46.373235	f	\N	\N	3	2	5	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.373235	public	f	7	\N	\N	qa-automation-engineer
4	DevOps Engineer	TRG Pakistan	Islamabad	180000	300000	Full-time	On-site	Cloud & DevOps	Senior	3	Bachelor	["Docker", "Kubernetes", "AWS", "CI/CD", "Linux"]	About the Role:\nTRG Pakistan needs an experienced DevOps Engineer to manage our cloud infrastructure on AWS and streamline deployment pipelines.\n\nResponsibilities:\n• Design and manage cloud infrastructure on AWS (EC2, S3, RDS, Lambda)\n• Build and maintain CI/CD pipelines using Jenkins, GitHub Actions, or GitLab CI\n• Implement Infrastructure as Code using Terraform and CloudFormation\n• Monitor system performance using Prometheus, Grafana, and CloudWatch\n• Ensure 99.9% uptime for production services\n• Implement security best practices and disaster recovery plans\n\nRequirements:\n• 3+ years of DevOps/SRE experience\n• Strong knowledge of AWS services, Docker, and Kubernetes\n• Experience with Terraform, Ansible, or similar IaC tools\n• Proficiency in Linux administration and shell scripting\n• Understanding of networking, DNS, and load balancing\n\nBenefits:\n• PKR 180K–300K/month\n• On-site role at Islamabad office\n• Comprehensive health insurance\n• Annual bonuses up to 2 months salary\n• Dedicated learning budget\n• Company-provided laptop and peripherals	active	TRG HR Team	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	devops-engineer
21	React Native Developer	PayFast Technologies	Karachi	150000	280000	Full-time	Hybrid	FinTech	Mid-level	\N	Bachelor's	["React Native", "TypeScript", "Redux", "Firebase"]	<p>Join our mobile team to build the PayFast consumer app serving 1M+ users. You'll work on React Native for both iOS and Android, integrating payment APIs and biometric authentication.</p>	active	Admin	2026-03-28 15:21:46.350349	f	\N	\N	1	2	5	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.350349	public	f	9	\N	\N	react-native-developer
22	SEO Specialist	NexGen Digital	Lahore	80000	150000	Full-time	On-site	Digital Marketing	Mid-level	\N	Bachelor's	["SEO Strategy", "Google Analytics", "Keyword Research", "Content Writing", "Technical SEO"]	<p>We're looking for an SEO specialist to manage organic growth strategies for our portfolio of 20+ clients. You'll conduct keyword research, technical audits, and content optimization.</p>	active	Admin	2026-03-28 15:21:46.354597	f	\N	\N	3	2	4	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.354597	public	f	8	\N	\N	seo-specialist
23	Machine Learning Engineer	MediLink Health	Islamabad	300000	500000	Full-time	Hybrid	Healthcare Technology	Senior	\N	Master's	["Python", "TensorFlow", "Deep Learning", "NLP", "Computer Vision"]	<p>Build AI models for medical image analysis, drug interaction prediction, and patient outcome forecasting. Join our AI team that's transforming healthcare in Pakistan.</p>	active	Admin	2026-03-28 15:21:46.35739	f	\N	\N	2	4	8	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.35739	public	f	11	\N	\N	machine-learning-engineer
24	Senior PHP Laravel Developer	Logix ERP Solutions	Lahore	200000	350000	Full-time	On-site	Enterprise Software	Senior	\N	Bachelor's	["PHP", "Laravel", "MySQL", "REST APIs", "Redis"]	<p>Develop and maintain ERP modules for manufacturing clients. Work with complex business logic, inventory management, and financial reporting systems.</p>	active	Admin	2026-03-28 15:21:46.360619	f	\N	\N	3	5	8	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.360619	public	f	13	\N	\N	senior-php-laravel-developer
25	Electrical Site Engineer	Greenergy Pakistan	Lahore	120000	200000	Full-time	On-site	Energy	Mid-level	\N	Bachelor's	["Power Systems", "AutoCAD Electrical", "PLC Programming", "Circuit Design"]	<p>Manage solar panel installation projects across Punjab. Responsibilities include site surveys, electrical design, team supervision, and quality assurance.</p>	active	Admin	2026-03-28 15:21:46.36386	f	\N	\N	1	3	6	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.36386	public	f	10	\N	\N	electrical-site-engineer
26	HR Business Partner	PayFast Technologies	Karachi	250000	400000	Full-time	On-site	FinTech	Senior	\N	Master's	["Talent Acquisition", "Employee Engagement", "Performance Management", "HR Analytics"]	<p>Partner with business leaders to drive HR strategy for our growing 300+ team. Lead talent acquisition, performance reviews, and culture building initiatives.</p>	active	Admin	2026-03-28 15:21:46.366947	f	\N	\N	3	5	10	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.366947	public	f	9	\N	\N	hr-business-partner
27	Full-Stack Developer (MERN)	TechVista Solutions	Islamabad	180000	320000	Full-time	Hybrid	Information Technology	Mid-level	\N	Bachelor's	["React", "Node.js", "MongoDB", "Express.js", "TypeScript"]	<p>Build web applications for international clients using the MERN stack. We work on e-commerce, SaaS, and enterprise projects with agile methodology.</p>	active	Admin	2026-03-28 15:21:46.370078	f	\N	\N	3	3	5	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.370078	public	f	7	\N	\N	full-stack-developer-mern
29	Civil Project Manager	BuildPro Construction	Rawalpindi	350000	600000	Full-time	On-site	Construction	Senior	\N	Bachelor's	["Construction Management", "Project Estimation", "AutoCAD Civil", "Structural Analysis"]	<p>Lead large-scale construction projects (commercial & residential). Oversee budgets of PKR 500M+, coordinate with architects, and ensure timely project delivery.</p>	active	Admin	2026-03-28 15:21:46.37686	f	\N	\N	1	8	15	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.37686	public	f	12	\N	\N	civil-project-manager
30	EdTech Product Designer	EduVault	Islamabad	120000	220000	Full-time	Hybrid	EdTech	Mid-level	\N	Bachelor's	["Figma", "User Research", "Prototyping", "Design Systems", "Responsive Design"]	<p>Design intuitive learning experiences for students and teachers. Conduct user research with Pakistani students, create wireframes, and build our design system.</p>	active	Admin	2026-03-28 15:21:46.381191	f	\N	\N	3	2	5	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.381191	public	f	14	\N	\N	edtech-product-designer
31	Financial Controller	Greenergy Pakistan	Lahore	400000	700000	Full-time	On-site	Energy	Senior	\N	Master's	["Financial Reporting", "Budgeting", "SAP", "Auditing", "IFRS"]	<p>Oversee all financial operations for the company. Manage financial reporting, budgeting, internal audits, and compliance. Report directly to the CFO.</p>	active	Admin	2026-03-28 15:21:46.383766	f	\N	\N	3	8	15	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-28 15:21:46.383766	public	f	10	\N	\N	financial-controller
5	Mobile App Developer (React Native)	Tkxel	Lahore	150000	250000	Full-time	Remote	Mobile App Development	Mid	2	Bachelor	["React Native", "JavaScript", "TypeScript", "iOS", "Android"]	About the Role:\nTkxel is looking for a Mobile App Developer specializing in React Native to build cross-platform mobile apps for our global client base.\n\nResponsibilities:\n• Develop cross-platform mobile applications using React Native\n• Implement native modules for iOS and Android when needed\n• Integrate third-party APIs and push notification services\n• Optimize app performance, memory usage, and battery consumption\n• Publish and maintain apps on App Store and Google Play Store\n• Work with UX designers to implement smooth animations and transitions\n\nRequirements:\n• 2+ years of React Native development experience\n• Published apps on App Store or Google Play\n• Knowledge of native iOS (Swift) or Android (Kotlin) development\n• Experience with state management (Redux, MobX) and navigation libraries\n• Familiarity with RESTful APIs and real-time communication (WebSockets)\n\nBenefits:\n• PKR 150K–250K/month\n• Remote work flexibility\n• Medical insurance for the entire family\n• Annual conference attendance sponsorship\n• Stock options available after 1 year\n• Quarterly team outings	active	Tkxel Hiring	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	mobile-app-developer-react-native
8	Software QA Engineer	Confiz	Lahore	80000	140000	Full-time	Remote	Quality Assurance & Testing	Junior	1	Bachelor	["Manual Testing", "Selenium", "Postman", "JIRA", "Test Cases"]	About the Role:\nConfiz is looking for a Software QA Engineer to ensure quality across our enterprise software products delivered to Fortune 500 clients.\n\nResponsibilities:\n• Design and execute comprehensive test plans for web and mobile applications\n• Write automated test scripts using Selenium, Cypress, or Playwright\n• Perform API testing using Postman and REST Assured\n• Set up and maintain CI/CD test automation pipelines\n• Track and report bugs using Jira with detailed reproduction steps\n• Conduct performance and load testing using JMeter or k6\n\nRequirements:\n• 2+ years of QA/testing experience\n• Proficiency in at least one automation framework (Selenium, Cypress, Playwright)\n• Experience with API testing and SQL database verification\n• ISTQB certification is preferred\n• Strong analytical and documentation skills\n\nBenefits:\n• PKR 100K–160K/month\n• On-site at Lahore DHA office\n• Complete medical coverage\n• Annual performance bonuses\n• Paid professional certifications\n• Company transport service	active	Confiz Recruitment	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	software-qa-engineer
12	Flutter Developer	Folio3	Karachi	120000	200000	Full-time	Remote	Mobile App Development	Mid	2	Bachelor	["Flutter", "Dart", "Firebase", "REST APIs", "Android"]	About the Role:\nFolio3 is hiring a Flutter Developer to build beautiful, high-performance cross-platform mobile applications for international clients.\n\nResponsibilities:\n• Build cross-platform mobile apps using Flutter and Dart\n• Implement complex UI designs with custom animations and transitions\n• Integrate RESTful APIs, Firebase, and third-party SDKs\n• Write unit tests and widget tests for reliability\n• Optimize app size, startup time, and frame rendering performance\n• Publish and manage apps on App Store and Google Play\n\nRequirements:\n• 2+ years of Flutter development experience\n• Published Flutter apps on major app stores\n• Knowledge of Dart, state management (BLoC, Riverpod, Provider)\n• Experience with Firebase (Auth, Firestore, Cloud Functions)\n• Understanding of CI/CD for mobile apps (Fastlane, Codemagic)\n\nBenefits:\n• PKR 120K–200K/month\n• Remote work with flexible hours\n• Health and life insurance\n• Annual learning budget of PKR 100K\n• Latest MacBook Pro provided\n• Team building events and hackathons	active	Folio3 Talent Team	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	flutter-developer
2	React Frontend Developer	10Pearls	Lahore	120000	200000	Full-time	Remote	IT & Software Development	Mid	2	Bachelor	["React", "JavaScript", "TypeScript", "CSS", "Redux"]	About the Role:\n10Pearls is hiring a React Frontend Developer to build modern, responsive UIs for enterprise clients across North America and Europe.\n\nResponsibilities:\n• Develop pixel-perfect, responsive user interfaces using React and TypeScript\n• Implement state management solutions using Redux/Zustand\n• Integrate RESTful and GraphQL APIs with frontend applications\n• Write reusable components and front-end libraries\n• Optimize applications for maximum performance and scalability\n• Collaborate closely with backend engineers and UX designers\n\nRequirements:\n• 2+ years of experience with React and modern JavaScript\n• Strong knowledge of TypeScript, CSS3, and responsive design\n• Familiarity with Redux, React Query, or similar state management\n• Experience with Git, CI/CD pipelines, and agile methodologies\n• Bachelor's degree in Computer Science or equivalent\n\nBenefits:\n• Fully remote work flexibility\n• PKR 120K–200K/month salary\n• Medical and life insurance\n• Learning & development stipend\n• Annual international team meetups\n• Flexible working hours	active	10Pearls Recruitment	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	react-frontend-developer
10	Cloud Solutions Architect	Inbox Business Technologies	Islamabad	250000	450000	Full-time	Hybrid	Cloud & DevOps	Senior	5	Bachelor	["AWS", "Azure", "Cloud Architecture", "Microservices", "Security"]	About the Role:\nInbox Business Technologies is seeking a Cloud Solutions Architect to design enterprise cloud infrastructure for banks and large corporations across Pakistan.\n\nResponsibilities:\n• Design and implement cloud architecture solutions on AWS, Azure, and GCP\n• Lead migration projects from on-premises to cloud infrastructure\n• Create technical proposals and architecture diagrams for enterprise clients\n• Implement security, compliance, and disaster recovery strategies\n• Mentor engineering teams on cloud best practices\n• Manage relationships with cloud vendors and partners\n\nRequirements:\n• 5+ years of experience in cloud architecture and infrastructure\n• AWS Solutions Architect Professional or Azure Solutions Architect certification\n• Experience with multi-cloud and hybrid cloud environments\n• Strong knowledge of networking, security, and compliance frameworks\n• Excellent presentation and client-facing communication skills\n\nBenefits:\n• PKR 350K–500K/month\n• Remote-first with quarterly office meetups in Karachi\n• Premium health insurance for family\n• Company equity/stock options\n• Annual international training budget (up to USD 5,000)\n• Executive car allowance	active	Inbox BT Hiring	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-20 20:15:59.8848	public	f	\N	\N	\N	cloud-solutions-architect
1	Senior Full-Stack Developer	Systems Limited	Karachi	200000	350000	Full-time	Hybrid	IT & Software Development	Senior	4	Bachelor	["React", "Node.js", "TypeScript", "PostgreSQL", "REST APIs"]	About the Role:\nWe are looking for a Senior Full-Stack Developer to lead development of scalable web applications at Systems Limited, Pakistan's largest IT company.\n\nResponsibilities:\n• Architect and build complex web applications using React, Node.js, and TypeScript\n• Design and optimize PostgreSQL databases and RESTful APIs\n• Mentor junior developers and conduct code reviews\n• Collaborate with product managers and designers to deliver high-quality features\n• Implement CI/CD pipelines and ensure deployment best practices\n• Write comprehensive unit and integration tests\n\nRequirements:\n• 4+ years of experience in full-stack web development\n• Strong proficiency in React, Node.js, TypeScript, and PostgreSQL\n• Experience with cloud services (AWS/Azure/GCP)\n• Excellent problem-solving and communication skills\n• Bachelor's degree in Computer Science or related field\n\nBenefits:\n• Competitive salary (PKR 200K–350K/month)\n• Health insurance for you and your family\n• Annual performance bonuses\n• Flexible hybrid work arrangement\n• Professional development budget\n• 20 paid leave days per year	open	Systems Limited HR	2026-03-19 07:25:44.395174	f	\N	\N	1	\N	\N	\N	[]	[]	[]	\N	\N	\N	\N	\N	\N	\N	\N	\N	2026-03-27 18:31:02.703	public	f	\N	\N	2026-06-01 00:00:00	senior-full-stack-developer
\.


--
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (id, name, description, permissions, is_active, created_at, updated_at) FROM stdin;
2	Sales Officer	Sales officers receive new website / popup leads automatically in round-robin and follow up by phone.	{"leads": {"edit": true, "view": true, "create": true, "delete": false}, "dashboard": {"view": true}}	t	2026-04-28 10:04:08.104142	2026-04-28 10:04:08.104142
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
1	\N	Test	test@test.com	Test	Test message	f	\N	2026-03-30 12:33:14.886066
\.


--
-- Data for Name: terms_conditions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.terms_conditions (id, name, description, content, is_active, created_at, updated_at) FROM stdin;
1	Standard Recruitment Agreement	Standard T&C for all placements	- Payment due within 30 days of placement\n  - Replacement guarantee: 90 days\n  - Our fee is non-refundable after candidate starts	t	2026-05-02 19:56:01.124534	2026-05-02 19:56:01.124534
2	Test Rich Text TC	\N	<ul><li><p>These are the terms.d text</p></li><li><p>Bullet item one</p></li></ul><p></p>	t	2026-05-02 20:10:39.663716	2026-05-02 20:10:39.663716
\.


--
-- Name: activity_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.activity_logs_id_seq', 51, true);


--
-- Name: admin_password_reset_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_password_reset_tokens_id_seq', 3, true);


--
-- Name: admin_users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admin_users_id_seq', 16, true);


--
-- Name: candidate_call_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_call_logs_id_seq', 33, true);


--
-- Name: candidate_certifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_certifications_id_seq', 22, true);


--
-- Name: candidate_documents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_documents_id_seq', 1, false);


--
-- Name: candidate_education_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_education_id_seq', 27, true);


--
-- Name: candidate_experience_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_experience_id_seq', 34, true);


--
-- Name: candidate_job_preferences_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_job_preferences_id_seq', 16, true);


--
-- Name: candidate_password_reset_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_password_reset_tokens_id_seq', 1, true);


--
-- Name: candidate_privacy_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_privacy_settings_id_seq', 16, true);


--
-- Name: candidate_profile_insights_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_profile_insights_id_seq', 20, true);


--
-- Name: candidate_profiles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_profiles_id_seq', 52, true);


--
-- Name: candidate_projects_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_projects_id_seq', 11, true);


--
-- Name: candidate_security_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_security_settings_id_seq', 13, true);


--
-- Name: candidate_skills_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_skills_id_seq', 102, true);


--
-- Name: candidate_strengths_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_strengths_id_seq', 21, true);


--
-- Name: channel_accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.channel_accounts_id_seq', 2, true);


--
-- Name: chat_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.chat_messages_id_seq', 9, true);


--
-- Name: cms_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cms_settings_id_seq', 10, true);


--
-- Name: conversations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.conversations_id_seq', 4, true);


--
-- Name: email_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.email_settings_id_seq', 8, true);


--
-- Name: employer_password_reset_tokens_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employer_password_reset_tokens_id_seq', 1, true);


--
-- Name: employer_requirements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employer_requirements_id_seq', 12, true);


--
-- Name: employers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.employers_id_seq', 14, true);


--
-- Name: interview_evaluations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.interview_evaluations_id_seq', 9, true);


--
-- Name: interview_schedules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.interview_schedules_id_seq', 3, true);


--
-- Name: job_applications_ext_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_applications_ext_id_seq', 1, false);


--
-- Name: job_applications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_applications_id_seq', 43, true);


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

SELECT pg_catalog.setval('public.job_skills_id_seq', 3, true);


--
-- Name: lead_call_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lead_call_logs_id_seq', 2, true);


--
-- Name: lead_requirements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lead_requirements_id_seq', 5, true);


--
-- Name: lead_responsible_persons_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.lead_responsible_persons_id_seq', 1, true);


--
-- Name: leads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leads_id_seq', 52, true);


--
-- Name: master_skill_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.master_skill_categories_id_seq', 19, true);


--
-- Name: master_skill_subcategories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.master_skill_subcategories_id_seq', 62, true);


--
-- Name: master_skills_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.master_skills_id_seq', 478, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 10, true);


--
-- Name: policy_documents_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.policy_documents_id_seq', 1, true);


--
-- Name: proposal_comments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.proposal_comments_id_seq', 2, true);


--
-- Name: published_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.published_jobs_id_seq', 34, true);


--
-- Name: roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_id_seq', 2, true);


--
-- Name: saved_jobs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.saved_jobs_id_seq', 1, false);


--
-- Name: support_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.support_messages_id_seq', 1, true);


--
-- Name: terms_conditions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.terms_conditions_id_seq', 2, true);


--
-- Name: activity_logs activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.activity_logs
    ADD CONSTRAINT activity_logs_pkey PRIMARY KEY (id);


--
-- Name: admin_password_reset_tokens admin_password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_password_reset_tokens
    ADD CONSTRAINT admin_password_reset_tokens_pkey PRIMARY KEY (id);


--
-- Name: admin_password_reset_tokens admin_password_reset_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_password_reset_tokens
    ADD CONSTRAINT admin_password_reset_tokens_token_unique UNIQUE (token);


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
-- Name: candidate_call_logs candidate_call_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_call_logs
    ADD CONSTRAINT candidate_call_logs_pkey PRIMARY KEY (id);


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
-- Name: candidate_password_reset_tokens candidate_password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_password_reset_tokens
    ADD CONSTRAINT candidate_password_reset_tokens_pkey PRIMARY KEY (id);


--
-- Name: candidate_password_reset_tokens candidate_password_reset_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_password_reset_tokens
    ADD CONSTRAINT candidate_password_reset_tokens_token_unique UNIQUE (token);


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
-- Name: channel_accounts channel_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.channel_accounts
    ADD CONSTRAINT channel_accounts_pkey PRIMARY KEY (id);


--
-- Name: chat_messages chat_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT chat_messages_pkey PRIMARY KEY (id);


--
-- Name: cms_settings cms_settings_key_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_settings
    ADD CONSTRAINT cms_settings_key_key UNIQUE (key);


--
-- Name: cms_settings cms_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cms_settings
    ADD CONSTRAINT cms_settings_pkey PRIMARY KEY (id);


--
-- Name: conversations conversations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_pkey PRIMARY KEY (id);


--
-- Name: email_settings email_settings_key_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_settings
    ADD CONSTRAINT email_settings_key_unique UNIQUE (key);


--
-- Name: email_settings email_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.email_settings
    ADD CONSTRAINT email_settings_pkey PRIMARY KEY (id);


--
-- Name: employer_password_reset_tokens employer_password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employer_password_reset_tokens
    ADD CONSTRAINT employer_password_reset_tokens_pkey PRIMARY KEY (id);


--
-- Name: employer_password_reset_tokens employer_password_reset_tokens_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employer_password_reset_tokens
    ADD CONSTRAINT employer_password_reset_tokens_token_unique UNIQUE (token);


--
-- Name: employer_requirements employer_requirements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employer_requirements
    ADD CONSTRAINT employer_requirements_pkey PRIMARY KEY (id);


--
-- Name: employers employers_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.employers
    ADD CONSTRAINT employers_email_unique UNIQUE (email);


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
-- Name: interview_schedules interview_schedules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_schedules
    ADD CONSTRAINT interview_schedules_pkey PRIMARY KEY (id);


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
-- Name: lead_call_logs lead_call_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_call_logs
    ADD CONSTRAINT lead_call_logs_pkey PRIMARY KEY (id);


--
-- Name: lead_requirements lead_requirements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_requirements
    ADD CONSTRAINT lead_requirements_pkey PRIMARY KEY (id);


--
-- Name: lead_responsible_persons lead_responsible_persons_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_responsible_persons
    ADD CONSTRAINT lead_responsible_persons_name_unique UNIQUE (name);


--
-- Name: lead_responsible_persons lead_responsible_persons_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.lead_responsible_persons
    ADD CONSTRAINT lead_responsible_persons_pkey PRIMARY KEY (id);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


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
-- Name: policy_documents policy_documents_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.policy_documents
    ADD CONSTRAINT policy_documents_pkey PRIMARY KEY (id);


--
-- Name: proposal_comments proposal_comments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_comments
    ADD CONSTRAINT proposal_comments_pkey PRIMARY KEY (id);


--
-- Name: published_jobs published_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.published_jobs
    ADD CONSTRAINT published_jobs_pkey PRIMARY KEY (id);


--
-- Name: published_jobs published_jobs_slug_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.published_jobs
    ADD CONSTRAINT published_jobs_slug_unique UNIQUE (slug);


--
-- Name: roles roles_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_name_unique UNIQUE (name);


--
-- Name: roles roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.roles
    ADD CONSTRAINT roles_pkey PRIMARY KEY (id);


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
-- Name: terms_conditions terms_conditions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.terms_conditions
    ADD CONSTRAINT terms_conditions_pkey PRIMARY KEY (id);


--
-- Name: channel_accounts_channel_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX channel_accounts_channel_unique ON public.channel_accounts USING btree (channel);


--
-- Name: chat_messages_external_id_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX chat_messages_external_id_unique ON public.chat_messages USING btree (conversation_id, external_message_id);


--
-- Name: conversations_channel_user_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX conversations_channel_user_unique ON public.conversations USING btree (channel_account_id, external_user_id);


--
-- Name: admin_password_reset_tokens admin_password_reset_tokens_admin_user_id_admin_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_password_reset_tokens
    ADD CONSTRAINT admin_password_reset_tokens_admin_user_id_admin_users_id_fk FOREIGN KEY (admin_user_id) REFERENCES public.admin_users(id) ON DELETE CASCADE;


--
-- Name: candidate_call_logs candidate_call_logs_candidate_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_call_logs
    ADD CONSTRAINT candidate_call_logs_candidate_id_fkey FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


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
-- Name: candidate_password_reset_tokens candidate_password_reset_tokens_candidate_id_candidate_profiles; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.candidate_password_reset_tokens
    ADD CONSTRAINT candidate_password_reset_tokens_candidate_id_candidate_profiles FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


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
-- Name: chat_messages chat_messages_conversation_id_conversations_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.chat_messages
    ADD CONSTRAINT chat_messages_conversation_id_conversations_id_fk FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;


--
-- Name: conversations conversations_channel_account_id_channel_accounts_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_channel_account_id_channel_accounts_id_fk FOREIGN KEY (channel_account_id) REFERENCES public.channel_accounts(id) ON DELETE CASCADE;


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
-- Name: interview_schedules interview_schedules_application_id_job_applications_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_schedules
    ADD CONSTRAINT interview_schedules_application_id_job_applications_id_fk FOREIGN KEY (application_id) REFERENCES public.job_applications(id) ON DELETE SET NULL;


--
-- Name: interview_schedules interview_schedules_candidate_id_candidate_profiles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_schedules
    ADD CONSTRAINT interview_schedules_candidate_id_candidate_profiles_id_fk FOREIGN KEY (candidate_id) REFERENCES public.candidate_profiles(id) ON DELETE CASCADE;


--
-- Name: interview_schedules interview_schedules_job_id_published_jobs_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.interview_schedules
    ADD CONSTRAINT interview_schedules_job_id_published_jobs_id_fk FOREIGN KEY (job_id) REFERENCES public.published_jobs(id) ON DELETE CASCADE;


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
-- Name: proposal_comments proposal_comments_requirement_id_employer_requirements_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.proposal_comments
    ADD CONSTRAINT proposal_comments_requirement_id_employer_requirements_id_fk FOREIGN KEY (requirement_id) REFERENCES public.employer_requirements(id) ON DELETE CASCADE;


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

\unrestrict lmXtXlc4bqwoN55xImvH6TpHfyW9d85bj4GaRLOj8oOUsbQ0t2tDNkjEJdaa3TM

