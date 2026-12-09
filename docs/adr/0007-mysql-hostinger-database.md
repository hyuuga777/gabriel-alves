# ADR-0007: MySQL como Banco Principal

## Status

Aceito (supersede o ADR-0002)

## Data

Dezembro de 2026

## Contexto

O ADR-0002 definiu PostgreSQL via Supabase. A configuração atual do projeto divergiu dessa decisão: o schema Prisma usa o provider `mysql`, e a aplicação de produção no Coolify aponta para o MySQL gerenciado pela Hostinger. O projeto Fitness SaaS no Coolify contém a aplicação, sem um recurso de banco associado.

O desenvolvimento local precisa usar o mesmo provider sem apontar para a base de produção.

## Decisão

- Manter MySQL como banco primário da aplicação.
- Usar o MySQL da Hostinger em produção.
- Usar uma base local MySQL/MariaDB separada para desenvolvimento.
- Não executar seed, `db push` ou testes que escrevam dados contra a base de produção.

## Consequências

### Positivas

- O provider Prisma corresponde ao banco configurado pela aplicação em produção.
- O desenvolvimento local fica isolado dos dados de produção.

### Negativas

- Alterações de schema precisam ser aplicadas e verificadas em cada ambiente.
- Cópias locais de dados de produção exigem cuidado especial, pois podem conter dados pessoais, de saúde e de pagamentos.

## Implementação

- `prisma/schema.prisma` usa `provider = "mysql"`.
- `DATABASE_URL` deve ser configurada por ambiente e mantida fora do Git.
- Para desenvolvimento, usar uma base MySQL/MariaDB local; não reutilizar a URL de produção.

## Decisões relacionadas

- [ADR-0002: PostgreSQL via Supabase](./0002-postgresql-supabase-database.md) — decisão histórica supersedida.
- [ADR-0003: Prisma como ORM](./0003-prisma-orm.md).
