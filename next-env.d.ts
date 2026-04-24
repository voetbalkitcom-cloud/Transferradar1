-- Seed clubs: Eredivisie + Keuken Kampioen Divisie, zonder Jong-teams
insert into public.clubs (name, slug, short_name, league, logo_text, primary_color, accent_from, accent_to) values
('Ajax', 'ajax', 'AJA', 'eredivisie', 'AJ', '#D71920', '#ef4444', '#be123c'),
('AZ', 'az', 'AZ', 'eredivisie', 'AZ', '#D91E28', '#ef4444', '#f97316'),
('Excelsior', 'excelsior', 'EXC', 'eredivisie', 'EX', '#18181B', '#27272a', '#dc2626'),
('Feyenoord', 'feyenoord', 'FEY', 'eredivisie', 'FE', '#151515', '#18181b', '#b91c1c'),
('Fortuna Sittard', 'fortuna-sittard', 'FOR', 'eredivisie', 'FO', '#FACC15', '#facc15', '#16a34a'),
('Go Ahead Eagles', 'go-ahead-eagles', 'GAE', 'eredivisie', 'GA', '#B91C1C', '#b91c1c', '#f59e0b'),
('FC Groningen', 'fc-groningen', 'GRO', 'eredivisie', 'GR', '#15803D', '#15803d', '#22c55e'),
('sc Heerenveen', 'sc-heerenveen', 'HEE', 'eredivisie', 'HE', '#2563EB', '#2563eb', '#ef4444'),
('Heracles Almelo', 'heracles-almelo', 'HER', 'eredivisie', 'HE', '#111827', '#111827', '#e5e7eb'),
('NAC Breda', 'nac-breda', 'NAC', 'eredivisie', 'NA', '#FACC15', '#facc15', '#111827'),
('NEC Nijmegen', 'nec-nijmegen', 'NEC', 'eredivisie', 'NE', '#DC2626', '#dc2626', '#16a34a'),
('PEC Zwolle', 'pec-zwolle', 'PEC', 'eredivisie', 'PE', '#2563EB', '#2563eb', '#0ea5e9'),
('PSV', 'psv', 'PSV', 'eredivisie', 'PS', '#C8102E', '#dc2626', '#ef4444'),
('Sparta Rotterdam', 'sparta-rotterdam', 'SPA', 'eredivisie', 'SP', '#B91C1C', '#b91c1c', '#f8fafc'),
('Telstar', 'telstar', 'TEL', 'eredivisie', 'TE', '#1D4ED8', '#1d4ed8', '#dc2626'),
('FC Twente', 'fc-twente', 'TWE', 'eredivisie', 'TW', '#991B1B', '#991b1b', '#111827'),
('FC Utrecht', 'fc-utrecht', 'UTR', 'eredivisie', 'UT', '#BE123C', '#be123c', '#dc2626'),
('FC Volendam', 'fc-volendam', 'VOL', 'eredivisie', 'VO', '#F97316', '#f97316', '#ef4444'),
('ADO Den Haag', 'ado-den-haag', 'ADO', 'kkd', 'AD', '#16A34A', '#16a34a', '#facc15'),
('Almere City FC', 'almere-city-fc', 'ALM', 'kkd', 'AL', '#DC2626', '#dc2626', '#111827'),
('SC Cambuur', 'sc-cambuur', 'CAM', 'kkd', 'CA', '#FACC15', '#facc15', '#2563eb'),
('FC Den Bosch', 'fc-den-bosch', 'DBO', 'kkd', 'DB', '#2563EB', '#2563eb', '#facc15'),
('FC Dordrecht', 'fc-dordrecht', 'DOR', 'kkd', 'DO', '#DC2626', '#dc2626', '#f8fafc'),
('FC Eindhoven', 'fc-eindhoven', 'EIN', 'kkd', 'EI', '#2563EB', '#2563eb', '#111827'),
('FC Emmen', 'fc-emmen', 'EMM', 'kkd', 'EM', '#DC2626', '#dc2626', '#f8fafc'),
('De Graafschap', 'de-graafschap', 'GRA', 'kkd', 'GR', '#2563EB', '#2563eb', '#f8fafc'),
('Helmond Sport', 'helmond-sport', 'HEL', 'kkd', 'HE', '#DC2626', '#dc2626', '#111827'),
('MVV Maastricht', 'mvv-maastricht', 'MVV', 'kkd', 'MV', '#DC2626', '#dc2626', '#f8fafc'),
('RKC Waalwijk', 'rkc-waalwijk', 'RKC', 'kkd', 'RK', '#FACC15', '#facc15', '#2563eb'),
('Roda JC Kerkrade', 'roda-jc-kerkrade', 'ROD', 'kkd', 'RO', '#FACC15', '#facc15', '#111827'),
('TOP Oss', 'top-oss', 'OSS', 'kkd', 'OS', '#DC2626', '#dc2626', '#f8fafc'),
('Vitesse', 'vitesse', 'VIT', 'kkd', 'VI', '#FACC15', '#facc15', '#111827'),
('VVV-Venlo', 'vvv-venlo', 'VVV', 'kkd', 'VV', '#FACC15', '#facc15', '#111827'),
('Willem II', 'willem-ii', 'WIL', 'kkd', 'WI', '#DC2626', '#dc2626', '#2563eb')
on conflict (slug) do update set name = excluded.name, short_name = excluded.short_name, league = excluded.league, logo_text = excluded.logo_text, primary_color = excluded.primary_color, accent_from = excluded.accent_from, accent_to = excluded.accent_to;

-- Demo-geruchten
insert into public.rumours (club_id, player_name, from_club_name, to_club_text, status, reliability, reliability_score, source_name, source_url, summary, body, highlighted)
select id, 'Jorrel Hato', 'Ajax', 'Barcelona / Arsenal', 'rumour', 'high', 8.4, 'Clubwatcher', 'https://example.com', 'Barcelona heeft opnieuw contact gezocht met het kamp-Hato. Arsenal blijft nadrukkelijk in beeld.', 'Barcelona volgt Jorrel Hato al langer en heeft volgens meerdere bronnen opnieuw contact gelegd. Ajax wil alleen praten bij een fors bedrag.', true
from public.clubs where slug = 'ajax'
on conflict do nothing;

insert into public.rumours (club_id, player_name, from_club_name, to_club_text, status, reliability, reliability_score, source_name, summary, body)
select id, 'Sem Steijn', 'FC Twente', 'Feyenoord', 'almost_done', 'medium', 6.9, 'Regionale media', 'Feyenoord wil snel schakelen en ziet Steijn als directe versterking op het middenveld.', 'Feyenoord wil snel schakelen, maar de vraagprijs blijft bepalend.'
from public.clubs where slug = 'fc-twente'
on conflict do nothing;

insert into public.rumours (club_id, player_name, from_club_name, to_club_text, status, reliability, reliability_score, source_name, summary, body)
select id, 'Couhaib Driouech', 'Excelsior', 'PSV', 'confirmed', 'high', 9.1, 'Clubkanalen', 'De deal is afgerond. Alleen de officiële presentatie moet nog volgen.', 'De deal is afgerond volgens clubkanalen.'
from public.clubs where slug = 'psv'
on conflict do nothing;
