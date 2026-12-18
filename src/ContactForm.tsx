import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRight } from 'lucide-react'

const contactSchema = z.object({
  name: z.string().min(2, 'Please enter your name.'),
  email: z.string().email('Please enter a valid email address.'),
  subject: z.string().min(3, 'Please add a subject.'),
  message: z.string().min(12, 'Please share a few more details.'),
})

type ContactFormValues = z.infer<typeof contactSchema>

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  })

  const onSubmit = () => {
    setSubmitted(true)
    reset()
  }

  return (
    <div className="contact-box">
      <form onSubmit={handleSubmit(onSubmit)} className="contact-form" noValidate>
        <div className="field-row">
          <label>
            <span>Name</span>
            <input type="text" {...register('name')} placeholder="Your name" aria-invalid={Boolean(errors.name)} />
            {errors.name && <small>{errors.name.message}</small>}
          </label>
          <label>
            <span>Email</span>
            <input type="email" {...register('email')} placeholder="your@email.com" aria-invalid={Boolean(errors.email)} />
            {errors.email && <small>{errors.email.message}</small>}
          </label>
        </div>

        <label>
          <span>Subject</span>
          <input type="text" {...register('subject')} placeholder="Project inquiry" aria-invalid={Boolean(errors.subject)} />
          {errors.subject && <small>{errors.subject.message}</small>}
        </label>

        <label>
          <span>Message</span>
          <textarea {...register('message')} placeholder="Tell me about your project, role, or opportunity..." aria-invalid={Boolean(errors.message)} />
          {errors.message && <small>{errors.message.message}</small>}
        </label>

        <button type="submit" className="btn btn-primary submit-btn">
          Send Message <ArrowRight size={15} />
        </button>
        {submitted && <p className="form-success">Thanks! This frontend form is ready for email integration with your preferred backend or email provider.</p>}
      </form>
    </div>
  )
}
