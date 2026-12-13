BEGIN;

REVOKE ALL PRIVILEGES ON TABLE public.content FROM crawler_writer;
REVOKE ALL PRIVILEGES ON SEQUENCE public.content_content_id_seq FROM crawler_writer;

COMMIT;
