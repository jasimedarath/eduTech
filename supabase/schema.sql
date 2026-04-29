create extension if not exists "pgcrypto";

do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('super_admin', 'admin', 'teacher', 'student');
  else
    begin
      alter type public.user_role add value if not exists 'super_admin';
      alter type public.user_role add value if not exists 'admin';
      alter type public.user_role add value if not exists 'teacher';
      alter type public.user_role add value if not exists 'student';
    exception when duplicate_object then null;
    end;
  end if;

  if not exists (select 1 from pg_type where typname = 'ai_content_type') then
    create type public.ai_content_type as enum ('explanation', 'image', 'video', 'quiz', 'usecase');
  end if;

  if not exists (select 1 from pg_type where typname = 'chat_role') then
    create type public.chat_role as enum ('user', 'assistant');
  end if;
end $$;

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  is_active boolean not null default true,
  disabled_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.schools add column if not exists is_active boolean not null default true;
alter table public.schools add column if not exists disabled_at timestamptz;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role public.user_role not null,
  school_id uuid references public.schools(id) on delete set null,
  invited_by uuid references public.users(id) on delete set null,
  is_active boolean not null default true,
  disabled_at timestamptz,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.users add column if not exists school_id uuid references public.schools(id) on delete set null;
alter table public.users add column if not exists invited_by uuid references public.users(id) on delete set null;
alter table public.users add column if not exists is_active boolean not null default true;
alter table public.users add column if not exists disabled_at timestamptz;

create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  subject text not null,
  grade integer not null check (grade between 6 and 8),
  teacher_id uuid references public.users(id) on delete set null,
  school_id uuid not null references public.schools(id) on delete cascade,
  join_code text unique not null,
  created_at timestamptz not null default now()
);

do $$
begin
  begin
    alter table public.classes alter column teacher_id drop not null;
  exception when others then null;
  end;

  begin
    alter table public.classes drop constraint if exists classes_teacher_id_fkey;
  exception when others then null;
  end;

  begin
    alter table public.classes
      add constraint classes_teacher_id_fkey
      foreign key (teacher_id) references public.users(id) on delete set null;
  exception when duplicate_object then null;
  end;
end $$;

create table if not exists public.school_subjects (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (school_id, name)
);

create table if not exists public.teacher_class_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.users(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  unique (teacher_id, class_id)
);

create table if not exists public.teacher_subject_assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.users(id) on delete cascade,
  subject_id uuid not null references public.school_subjects(id) on delete cascade,
  school_id uuid not null references public.schools(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  unique (teacher_id, subject_id)
);

create table if not exists public.class_enrollments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid not null references public.users(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique (class_id, student_id)
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text not null,
  grade integer not null check (grade between 6 and 8),
  class_id uuid not null references public.classes(id) on delete cascade,
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_content (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  type public.ai_content_type not null,
  prompt_used text not null,
  content_text text,
  content_url text,
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  class_id uuid not null references public.classes(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete set null,
  role public.chat_role not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  question text not null,
  options jsonb not null,
  correct_index integer not null check (correct_index between 0 and 3),
  explanation text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  student_id uuid not null references public.users(id) on delete cascade,
  selected_index integer not null check (selected_index between 0 and 3),
  is_correct boolean not null,
  attempted_at timestamptz not null default now()
);

create table if not exists public.student_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.users(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  understanding_score integer not null check (understanding_score between 0 and 100),
  xp_earned integer not null default 0,
  last_updated timestamptz not null default now(),
  unique (student_id, topic_id)
);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  subscription jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  school_id uuid references public.schools(id) on delete set null,
  role public.user_role,
  route text not null,
  provider text not null,
  action_type text not null,
  tokens_input integer not null default 0,
  tokens_output integer not null default 0,
  estimated_cost numeric(10,4) not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references public.users(id) on delete set null,
  target_user_id uuid references public.users(id) on delete set null,
  school_id uuid references public.schools(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.generate_join_code()
returns trigger
language plpgsql
as $$
begin
  if new.join_code is null or new.join_code = '' then
    new.join_code := upper(left(replace(new.id::text, '-', ''), 6));
  end if;
  return new;
end;
$$;

drop trigger if exists trg_generate_join_code on public.classes;
create trigger trg_generate_join_code
before insert on public.classes
for each row execute function public.generate_join_code();

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid();
$$;

create or replace function public.current_user_school_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select school_id from public.users where id = auth.uid();
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role()::text = 'super_admin';
$$;

create or replace function public.is_school_admin(target_school_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_user_role()::text = 'admin'
    and public.current_user_school_id() = target_school_id;
$$;

create or replace function public.can_manage_school(target_school_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_super_admin() or public.is_school_admin(target_school_id);
$$;

create or replace function public.is_teacher_for_class(target_class_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.classes c
    where c.id = target_class_id
      and (
        c.teacher_id = auth.uid()
        or exists (
          select 1
          from public.teacher_class_assignments tca
          where tca.class_id = c.id and tca.teacher_id = auth.uid()
        )
      )
  );
$$;

create or replace function public.is_student_in_class(target_class_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.class_enrollments ce
    where ce.class_id = target_class_id
      and ce.student_id = auth.uid()
  );
$$;

alter table public.users enable row level security;
alter table public.schools enable row level security;
alter table public.classes enable row level security;
alter table public.class_enrollments enable row level security;
alter table public.school_subjects enable row level security;
alter table public.teacher_class_assignments enable row level security;
alter table public.teacher_subject_assignments enable row level security;
alter table public.topics enable row level security;
alter table public.ai_content enable row level security;
alter table public.chat_messages enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.student_progress enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.ai_usage_logs enable row level security;
alter table public.admin_audit_logs enable row level security;

drop policy if exists "Users read own profile" on public.users;
drop policy if exists "Users insert own profile" on public.users;
drop policy if exists "Users update own profile" on public.users;
drop policy if exists "Admins read school users" on public.users;
drop policy if exists "Admins manage school users" on public.users;
drop policy if exists "Teachers create schools" on public.schools;
drop policy if exists "Teachers read own schools" on public.schools;
drop policy if exists "Admins manage schools" on public.schools;
drop policy if exists "Teachers manage own classes" on public.classes;
drop policy if exists "Admins read school classes" on public.classes;
drop policy if exists "Admins manage school classes" on public.classes;
drop policy if exists "Teachers manage class enrollments" on public.class_enrollments;
drop policy if exists "Students join a class with own account" on public.class_enrollments;
drop policy if exists "Students read own enrollments" on public.class_enrollments;
drop policy if exists "Admins read school enrollments" on public.class_enrollments;
drop policy if exists "Admins manage school enrollments" on public.class_enrollments;
drop policy if exists "Admins manage school subjects" on public.school_subjects;
drop policy if exists "Teachers read school subjects" on public.school_subjects;
drop policy if exists "Admins manage teacher class assignments" on public.teacher_class_assignments;
drop policy if exists "Teachers read own class assignments" on public.teacher_class_assignments;
drop policy if exists "Admins manage teacher subject assignments" on public.teacher_subject_assignments;
drop policy if exists "Teachers read own subject assignments" on public.teacher_subject_assignments;
drop policy if exists "Teachers manage topics in own classes" on public.topics;
drop policy if exists "Students read class topics" on public.topics;
drop policy if exists "Admins manage school topics" on public.topics;
drop policy if exists "Teachers manage own ai content" on public.ai_content;
drop policy if exists "Students read ai content in class" on public.ai_content;
drop policy if exists "Admins manage school ai content" on public.ai_content;
drop policy if exists "Students manage own chat" on public.chat_messages;
drop policy if exists "Teachers read class chat" on public.chat_messages;
drop policy if exists "Admins read school chat" on public.chat_messages;
drop policy if exists "Students read class quizzes" on public.quizzes;
drop policy if exists "Teachers manage class quizzes" on public.quizzes;
drop policy if exists "Admins manage school quizzes" on public.quizzes;
drop policy if exists "Students manage own attempts" on public.quiz_attempts;
drop policy if exists "Teachers read attempts in own classes" on public.quiz_attempts;
drop policy if exists "Admins read school attempts" on public.quiz_attempts;
drop policy if exists "Students manage own progress" on public.student_progress;
drop policy if exists "Teachers read class progress" on public.student_progress;
drop policy if exists "Admins read school progress" on public.student_progress;
drop policy if exists "Users manage own subscriptions" on public.push_subscriptions;
drop policy if exists "Admins read school subscriptions" on public.push_subscriptions;
drop policy if exists "Admins read school ai usage" on public.ai_usage_logs;
drop policy if exists "Super admins read all ai usage" on public.ai_usage_logs;
drop policy if exists "Admins read school audit logs" on public.admin_audit_logs;
drop policy if exists "Super admins read all audit logs" on public.admin_audit_logs;

create policy "Users read own profile" on public.users
for select to authenticated using (auth.uid() = id);

create policy "Users insert own profile" on public.users
for insert to authenticated with check (auth.uid() = id);

create policy "Users update own profile" on public.users
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "Admins read school users" on public.users
for select to authenticated using (
  public.is_super_admin() or public.can_manage_school(users.school_id)
);

create policy "Admins manage school users" on public.users
for all to authenticated using (
  public.is_super_admin() or public.can_manage_school(users.school_id)
)
with check (
  public.is_super_admin() or public.can_manage_school(users.school_id)
);

create policy "Teachers create schools" on public.schools
for insert to authenticated with check (
  public.current_user_role()::text in ('teacher', 'admin', 'super_admin')
);

create policy "Teachers read own schools" on public.schools
for select to authenticated using (
  exists (select 1 from public.classes c where c.school_id = schools.id and c.teacher_id = auth.uid())
);

create policy "Admins manage schools" on public.schools
for all to authenticated using (
  public.is_super_admin() or public.can_manage_school(schools.id)
)
with check (
  public.is_super_admin() or public.can_manage_school(schools.id)
);

create policy "Teachers manage own classes" on public.classes
for all to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

create policy "Admins read school classes" on public.classes
for select to authenticated using (public.can_manage_school(classes.school_id));

create policy "Admins manage school classes" on public.classes
for insert to authenticated with check (public.can_manage_school(classes.school_id));

create policy "Teachers manage class enrollments" on public.class_enrollments
for all to authenticated using (public.is_teacher_for_class(class_id))
with check (public.is_teacher_for_class(class_id));

create policy "Students join a class with own account" on public.class_enrollments
for insert to authenticated with check (student_id = auth.uid());

create policy "Students read own enrollments" on public.class_enrollments
for select to authenticated using (student_id = auth.uid());

create policy "Admins read school enrollments" on public.class_enrollments
for select to authenticated using (
  exists (
    select 1
    from public.classes c
    where c.id = class_enrollments.class_id and public.can_manage_school(c.school_id)
  )
);

create policy "Admins manage school enrollments" on public.class_enrollments
  for insert to authenticated with check (
    exists (
      select 1
      from public.classes c
      where c.id = class_enrollments.class_id and public.can_manage_school(c.school_id)
    )
  );

create policy "Admins manage school subjects" on public.school_subjects
for all to authenticated using (public.can_manage_school(school_subjects.school_id))
with check (public.can_manage_school(school_subjects.school_id));

create policy "Teachers read school subjects" on public.school_subjects
for select to authenticated using (
  exists (
    select 1
    from public.teacher_subject_assignments tsa
    where tsa.subject_id = school_subjects.id and tsa.teacher_id = auth.uid()
  )
);

create policy "Admins manage teacher class assignments" on public.teacher_class_assignments
for all to authenticated using (public.can_manage_school(teacher_class_assignments.school_id))
with check (public.can_manage_school(teacher_class_assignments.school_id));

create policy "Teachers read own class assignments" on public.teacher_class_assignments
for select to authenticated using (teacher_id = auth.uid());

create policy "Admins manage teacher subject assignments" on public.teacher_subject_assignments
for all to authenticated using (public.can_manage_school(teacher_subject_assignments.school_id))
with check (public.can_manage_school(teacher_subject_assignments.school_id));

create policy "Teachers read own subject assignments" on public.teacher_subject_assignments
for select to authenticated using (teacher_id = auth.uid());

create policy "Teachers manage topics in own classes" on public.topics
for all to authenticated using (public.is_teacher_for_class(class_id))
with check (public.is_teacher_for_class(class_id));

create policy "Students read class topics" on public.topics
for select to authenticated using (public.is_student_in_class(class_id));

create policy "Admins manage school topics" on public.topics
for all to authenticated using (
  exists (
    select 1 from public.classes c where c.id = topics.class_id and public.can_manage_school(c.school_id)
  )
)
with check (
  exists (
    select 1 from public.classes c where c.id = topics.class_id and public.can_manage_school(c.school_id)
  )
);

create policy "Teachers manage own ai content" on public.ai_content
for all to authenticated using (
  exists (select 1 from public.topics t where t.id = ai_content.topic_id and public.is_teacher_for_class(t.class_id))
)
with check (
  exists (select 1 from public.topics t where t.id = ai_content.topic_id and public.is_teacher_for_class(t.class_id))
);

create policy "Students read ai content in class" on public.ai_content
for select to authenticated using (
  exists (
    select 1
    from public.topics t
    join public.class_enrollments ce on ce.class_id = t.class_id
    where t.id = ai_content.topic_id and ce.student_id = auth.uid()
  )
);

create policy "Admins manage school ai content" on public.ai_content
for all to authenticated using (
  exists (
    select 1
    from public.topics t
    join public.classes c on c.id = t.class_id
    where t.id = ai_content.topic_id and public.can_manage_school(c.school_id)
  )
)
with check (
  exists (
    select 1
    from public.topics t
    join public.classes c on c.id = t.class_id
    where t.id = ai_content.topic_id and public.can_manage_school(c.school_id)
  )
);

create policy "Students manage own chat" on public.chat_messages
for all to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "Teachers read class chat" on public.chat_messages
for select to authenticated using (public.is_teacher_for_class(class_id));

create policy "Admins read school chat" on public.chat_messages
for select to authenticated using (
  exists (
    select 1 from public.classes c where c.id = chat_messages.class_id and public.can_manage_school(c.school_id)
  )
);

create policy "Students read class quizzes" on public.quizzes
for select to authenticated using (
  exists (
    select 1
    from public.topics t
    join public.class_enrollments ce on ce.class_id = t.class_id
    where t.id = quizzes.topic_id and ce.student_id = auth.uid()
  )
);

create policy "Teachers manage class quizzes" on public.quizzes
for all to authenticated using (
  exists (select 1 from public.topics t where t.id = quizzes.topic_id and public.is_teacher_for_class(t.class_id))
)
with check (
  exists (select 1 from public.topics t where t.id = quizzes.topic_id and public.is_teacher_for_class(t.class_id))
);

create policy "Admins manage school quizzes" on public.quizzes
for all to authenticated using (
  exists (
    select 1
    from public.topics t
    join public.classes c on c.id = t.class_id
    where t.id = quizzes.topic_id and public.can_manage_school(c.school_id)
  )
)
with check (
  exists (
    select 1
    from public.topics t
    join public.classes c on c.id = t.class_id
    where t.id = quizzes.topic_id and public.can_manage_school(c.school_id)
  )
);

create policy "Students manage own attempts" on public.quiz_attempts
for all to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "Teachers read attempts in own classes" on public.quiz_attempts
for select to authenticated using (
  exists (
    select 1
    from public.quizzes q
    join public.topics t on t.id = q.topic_id
    where q.id = quiz_attempts.quiz_id and public.is_teacher_for_class(t.class_id)
  )
);

create policy "Admins read school attempts" on public.quiz_attempts
for select to authenticated using (
  exists (
    select 1
    from public.quizzes q
    join public.topics t on t.id = q.topic_id
    join public.classes c on c.id = t.class_id
    where q.id = quiz_attempts.quiz_id and public.can_manage_school(c.school_id)
  )
);

create policy "Students manage own progress" on public.student_progress
for all to authenticated using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "Teachers read class progress" on public.student_progress
for select to authenticated using (
  exists (
    select 1
    from public.topics t
    join public.classes c on c.id = t.class_id
    where t.id = student_progress.topic_id and c.teacher_id = auth.uid()
  )
);

create policy "Admins read school progress" on public.student_progress
for select to authenticated using (
  exists (
    select 1
    from public.topics t
    join public.classes c on c.id = t.class_id
    where t.id = student_progress.topic_id and public.can_manage_school(c.school_id)
  )
);

create policy "Users manage own subscriptions" on public.push_subscriptions
for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "Admins read school subscriptions" on public.push_subscriptions
for select to authenticated using (
  exists (
    select 1 from public.users u where u.id = push_subscriptions.user_id and public.can_manage_school(u.school_id)
  )
);

create policy "Admins read school ai usage" on public.ai_usage_logs
for select to authenticated using (public.can_manage_school(ai_usage_logs.school_id));

create policy "Super admins read all ai usage" on public.ai_usage_logs
for select to authenticated using (public.is_super_admin());

create policy "Admins read school audit logs" on public.admin_audit_logs
for select to authenticated using (public.can_manage_school(admin_audit_logs.school_id));

create policy "Super admins read all audit logs" on public.admin_audit_logs
for select to authenticated using (public.is_super_admin());

create index if not exists idx_users_role on public.users (role);
create index if not exists idx_users_school_id on public.users (school_id);
create index if not exists idx_classes_teacher_id on public.classes (teacher_id);
create index if not exists idx_classes_school_id on public.classes (school_id);
create index if not exists idx_class_enrollments_student_id on public.class_enrollments (student_id);
create index if not exists idx_topics_class_id on public.topics (class_id);
create index if not exists idx_ai_content_topic_id on public.ai_content (topic_id);
create index if not exists idx_chat_messages_student_id on public.chat_messages (student_id);
create index if not exists idx_quiz_attempts_student_id on public.quiz_attempts (student_id);
create index if not exists idx_student_progress_student_id on public.student_progress (student_id);
create index if not exists idx_ai_usage_logs_user_id on public.ai_usage_logs (user_id);
create index if not exists idx_ai_usage_logs_school_id on public.ai_usage_logs (school_id);
create index if not exists idx_admin_audit_logs_school_id on public.admin_audit_logs (school_id);
