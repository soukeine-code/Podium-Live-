-- Donnees de demonstration (optionnel) - a executer apres schema.sql
insert into public.teams (name, school, color) values
  ('Les Algorithmes', 'Universite de Nantes', '#2563EB'),
  ('Code Rouge', 'INSA Lyon', '#EF4444'),
  ('Byte Force', 'EPITA Paris', '#10B981'),
  ('Quantum Owls', 'ENSIMAG Grenoble', '#7C3AED'),
  ('Null Pointers', 'Polytech Lille', '#F59E0B')
on conflict do nothing;

insert into public.events (name, description, order_index, status) values
  ('Quiz Culture Tech', 'Questions rapides sur le numerique', 1, 'completed'),
  ('Defi Algorithmique', 'Resolution de problemes en temps limite', 2, 'completed'),
  ('Hackathon Flash', 'Prototype en 45 minutes', 3, 'active')
on conflict do nothing;

insert into public.scores (team_id, event_id, score)
select t.id, e.id, v.score
from (values
  ('Les Algorithmes', 1, 85), ('Code Rouge', 1, 78), ('Byte Force', 1, 92), ('Quantum Owls', 1, 70), ('Null Pointers', 1, 64),
  ('Les Algorithmes', 2, 74), ('Code Rouge', 2, 88), ('Byte Force', 2, 80), ('Quantum Owls', 2, 91), ('Null Pointers', 2, 69)
) as v(team, ord, score)
join public.teams t on t.name = v.team
join public.events e on e.order_index = v.ord
on conflict do nothing;
