-- Esquema de la base de datos (Supabase / Postgres).
-- Registro de lo ejecutado en el SQL Editor. Para un proyecto nuevo, ejecutar completo una vez.

-- TABLAS
create table projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table project_members (
  project_id uuid references projects(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  primary key (project_id, user_id)
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  title text not null,
  status text not null default 'pendiente' check (status in ('pendiente','en_curso','hecha')),
  assignee_id uuid references auth.users(id) on delete set null,
  due_date date,
  created_at timestamptz not null default now()
);

create table comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table board_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null,
  color text not null default 'yellow',
  created_at timestamptz not null default now()
);

-- FUNCIÓN: ¿soy miembro de este proyecto? (evita recursión en las políticas)
create or replace function public.is_project_member(p_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from project_members
    where project_id = p_id and user_id = auth.uid()
  );
$$;

-- TRIGGER: el creador entra automáticamente como miembro
create or replace function public.add_owner_as_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into project_members (project_id, user_id) values (new.id, new.owner_id);
  return new;
end;
$$;

create trigger on_project_created
after insert on projects
for each row execute function public.add_owner_as_member();

-- RLS ACTIVADA EN TODAS LAS TABLAS
alter table projects enable row level security;
alter table project_members enable row level security;
alter table tasks enable row level security;
alter table comments enable row level security;
alter table board_notes enable row level security;

-- POLÍTICAS
create policy "projects_select" on projects for select
  using (is_project_member(id) or owner_id = auth.uid());
create policy "projects_insert" on projects for insert
  with check (owner_id = auth.uid());
create policy "projects_update" on projects for update
  using (owner_id = auth.uid());
create policy "projects_delete" on projects for delete
  using (owner_id = auth.uid());

create policy "members_select" on project_members for select
  using (is_project_member(project_id));
create policy "members_insert" on project_members for insert
  with check (exists (select 1 from projects where id = project_id and owner_id = auth.uid()));
create policy "members_delete" on project_members for delete
  using (user_id = auth.uid()
         or exists (select 1 from projects where id = project_id and owner_id = auth.uid()));

create policy "tasks_all" on tasks for all
  using (is_project_member(project_id))
  with check (is_project_member(project_id));

create policy "comments_select" on comments for select
  using (is_project_member(project_id));
create policy "comments_insert" on comments for insert
  with check (is_project_member(project_id) and user_id = auth.uid());
create policy "comments_delete" on comments for delete
  using (user_id = auth.uid());

create policy "notes_select" on board_notes for select
  using (is_project_member(project_id));
create policy "notes_insert" on board_notes for insert
  with check (is_project_member(project_id) and user_id = auth.uid());
create policy "notes_delete" on board_notes for delete
  using (user_id = auth.uid());

-- PERMISOS (sin esto, PostgREST devuelve "permission denied for table")
grant usage on schema public to authenticated;

grant select, insert, update, delete on table
  public.projects,
  public.project_members,
  public.tasks,
  public.comments,
  public.board_notes
to authenticated;

grant execute on function public.is_project_member(uuid) to authenticated;