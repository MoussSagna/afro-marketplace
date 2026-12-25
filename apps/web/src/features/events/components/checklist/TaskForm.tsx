import {
  ApiError,
  initialTaskForm,
  taskFormSchema,
  type EventTask,
  type EventTaskInput,
  type TaskFormValues,
  type TaskWhen,
} from '@afro/common';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Loader2, Plus } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { todayInParis } from '../../lib/eventDisplay';

const LABEL = 'text-[15px] font-extrabold';
const FIELD = 'h-12 rounded-xl bg-card text-base md:text-base';

/** Ajouter une tâche, ou en modifier une (nom, date, qui s'en occupe). */
export function TaskForm({
  task,
  onSubmit,
  onCancel,
}: {
  /** La tâche modifiée (absente : ajout). */
  task?: EventTask;
  /** Enregistre ; rejette avec l'erreur du serveur. */
  onSubmit(input: EventTaskInput): Promise<unknown>;
  onCancel(): void;
}) {
  const form = useForm<TaskFormValues, unknown, EventTaskInput>({
    resolver: zodResolver(taskFormSchema(todayInParis(), task)),
    defaultValues: initialTaskForm(task),
  });
  const when = useWatch({ control: form.control, name: 'when' });
  const { isSubmitting, errors } = form.formState;
  const choices: { value: TaskWhen; label: string }[] = [
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Dans un mois' },
    { value: 'date', label: 'Choisir une date' },
    { value: 'none', label: task?.offset && !task.dueOn ? 'Dès que possible' : 'Sans date' },
  ];

  const submit = form.handleSubmit(async (input) => {
    try {
      await onSubmit(input);
    } catch (error) {
      form.setError('root', {
        message:
          error instanceof ApiError && error.status < 500
            ? error.message
            : 'La tâche n’a pas pu être enregistrée. Vérifie ta connexion et réessaie.',
      });
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <FormField
          control={form.control}
          name="label"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={LABEL}>Qu’est-ce qu’il faut faire ?</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex. Louer des chaises pour la dot"
                  autoComplete="off"
                  aria-required
                  maxLength={120}
                  className={FIELD}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="when"
          render={({ field }) => (
            <FormItem>
              <p id="task-when" className={LABEL}>
                Pour quand ?
              </p>
              <div role="radiogroup" aria-labelledby="task-when" className="grid grid-cols-2 gap-2">
                {choices.map(({ value, label }) => (
                  <label
                    key={value}
                    className={cn(
                      'flex h-12 cursor-pointer items-center justify-center rounded-xl border bg-card px-1 text-[15px] font-bold has-focus-visible:ring-[3px] has-focus-visible:ring-ring',
                      field.value === value &&
                        'border-[#5a2410] bg-[#5a2410] text-primary-foreground',
                    )}
                  >
                    <input
                      type="radio"
                      name={field.name}
                      value={value}
                      checked={field.value === value}
                      onChange={() => field.onChange(value)}
                      className="sr-only"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </FormItem>
          )}
        />
        {when === 'date' && (
          <FormField
            control={form.control}
            name="dueOn"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={LABEL}>Avant le</FormLabel>
                <FormControl>
                  <Input type="date" aria-required className={FIELD} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="assignee"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={LABEL}>
                Qui s’en occupe ?
                <small className="font-semibold text-muted-foreground">(facultatif)</small>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Toi, Moussa, ta sœur…"
                  autoComplete="off"
                  maxLength={60}
                  className={FIELD}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {errors.root && (
          <p
            role="alert"
            className="rounded-[14px] bg-red-50 p-3 text-sm font-semibold text-destructive"
          >
            {errors.root.message}
          </p>
        )}
        <div className="mt-1 flex items-center gap-2.5 md:justify-end">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 rounded-full px-5 font-bold"
            onClick={onCancel}
          >
            Annuler
          </Button>
          <Button
            type="submit"
            variant="cta"
            size="lg"
            className="h-12 rounded-full text-base max-md:flex-1 has-[>svg]:px-6"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : task ? (
              <Check aria-hidden />
            ) : (
              <Plus aria-hidden />
            )}
            {task ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
