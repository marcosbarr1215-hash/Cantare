-- Ejecutar UNA vez en Supabase > SQL Editor, justo al publicar esta versión.
create or replace function public.cantare_ajustar_pack() returns trigger
language plpgsql as $$
declare p_antes text; p_ahora text;
begin
  if tg_op <> 'INSERT' then
    if old.estado in ('presente','ausente_sin_aviso') then p_antes := old.pack_id::text; end if;
  end if;
  if tg_op <> 'DELETE' then
    if new.estado in ('presente','ausente_sin_aviso') then p_ahora := new.pack_id::text; end if;
  end if;
  if p_antes is not distinct from p_ahora then return null; end if;
  if p_antes is not null then
    update public.packs_pagos set clases_consumidas = greatest(0, clases_consumidas - 1) where id = old.pack_id;
  end if;
  if p_ahora is not null then
    update public.packs_pagos set clases_consumidas = coalesce(clases_consumidas, 0) + 1 where id = new.pack_id;
  end if;
  return null;
end $$;

drop trigger if exists cantare_contador on public.turnos_clases;
create trigger cantare_contador
after insert or update or delete on public.turnos_clases
for each row execute function public.cantare_ajustar_pack();
