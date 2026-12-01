// formatos das respostas (validação e swagger)
import { z } from 'zod';

export const erroSchema = z.object({
  error: z.string(),
  message: z.string(),
});

export const aulaSchema = z.object({
  id: z.string(),
  cursoId: z.string(),
  titulo: z.string(),
  ordem: z.number().int(),
});

export const instrutorSchema = z.object({
  id: z.string(),
  nome: z.string(),
  email: z.string(),
  criadoEm: z.date(),
});

export const cursoSchema = z.object({
  id: z.string(),
  instrutorId: z.string(),
  titulo: z.string(),
  descricao: z.string(),
  cargaHoraria: z.number().int().nullable(),
  criadoEm: z.date(),
});

export const cursoComAulasSchema = cursoSchema.extend({
  aulas: z.array(aulaSchema),
});


export const matriculaSchema = z.object({
  id: z.string(),
  alunoId: z.string(),
  cursoId: z.string(),
  codigoCertificado: z.string().nullable(),
  criadoEm: z.date(),
});

export const alunoSchema = z.object({
  id: z.string(),
  nome: z.string(),
  email: z.string(),
  criadoEm: z.date(),
});

export const alunoComMatriculasSchema = alunoSchema.extend({
      matriculas: z.array(matriculaSchema),
    });


export const feedbackSchema = z.object({
  id: z.string(),
  matriculaId: z.string(),
  alunoId: z.string(),
  alunoNome: z.string(),
  nota: z.number().int(),
  comentario: z.string(),
  criadoEm: z.date(),
});

// o :id das urls
export const idParamSchema = z.object({ id: z.string().uuid() });
