-- Instrutor vira entidade e o curso passa a ter dono (instrutor_id).
-- Se a tabela cursos já tiver linhas, essa migração falha: zere o banco de teste com 'npx prisma migrate reset'.

-- AlterTable
ALTER TABLE "cursos" DROP COLUMN "instrutor",
ADD COLUMN     "instrutor_id" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "instrutores" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "instrutores_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "instrutores_email_key" ON "instrutores"("email");

-- AddForeignKey
ALTER TABLE "cursos" ADD CONSTRAINT "cursos_instrutor_id_fkey" FOREIGN KEY ("instrutor_id") REFERENCES "instrutores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

