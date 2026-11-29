import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createTeam, updateTeam } from '../../services/teamService'
import { errorMessage } from '../../services/supabase'
import type { Team } from '../../types'

const schema = z.object({
  name: z.string().trim().min(1, "Le nom de l'équipe est obligatoire.").max(100, '100 caractères maximum.'),
  school: z.string().trim().min(1, "L'établissement est obligatoire.").max(150, '150 caractères maximum.'),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Couleur invalide.')
})
type Values = z.infer<typeof schema>

export function TeamForm({ team, onDone }: { team?: Team; onDone: () => void }) {
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: team?.name ?? '', school: team?.school ?? '', color: team?.color ?? '#2563EB' }
  })
  const submit = async (v: Values) => {
    try {
      team ? await updateTeam(team.id, v) : await createTeam(v)
      toast.success(team ? 'Équipe modifiée.' : 'Équipe ajoutée.')
      onDone()
    } catch (e) {
      if ((e as { code?: string }).code === '23505') setError('name', { message: 'Une équipe porte déjà ce nom.' })
      else toast.error(errorMessage(e))
    }
  }
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div><label htmlFor="name" className="label">Nom de l'équipe</label>
        <input id="name" className="input" aria-invalid={!!errors.name} {...register('name')} />{errors.name && <p role="alert" className="err">{errors.name.message}</p>}</div>
      <div><label htmlFor="school" className="label">Établissement / École</label>
        <input id="school" className="input" aria-invalid={!!errors.school} {...register('school')} />{errors.school && <p role="alert" className="err">{errors.school.message}</p>}</div>
      <div><label htmlFor="color" className="label">Couleur de l'équipe</label>
        <input id="color" type="color" className="h-10 w-20 cursor-pointer rounded-lg border border-slate-300 bg-transparent p-1 dark:border-white/15" {...register('color')} />{errors.color && <p role="alert" className="err">{errors.color.message}</p>}</div>
      <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onDone}>Annuler</button>
        <button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Enregistrement…' : 'Enregistrer'}</button></div>
    </form>
  )
}
