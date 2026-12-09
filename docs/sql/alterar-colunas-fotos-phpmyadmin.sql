-- Corrige o tamanho das colunas de imagem/anexo no MySQL (de VARCHAR(191) para LONGTEXT)
-- Importe este arquivo no phpMyAdmin do ambiente de produção/homologação.

ALTER TABLE `FotoAvaliacao` MODIFY `url` LONGTEXT NOT NULL;
ALTER TABLE `Mensagem` MODIFY `anexoUrl` LONGTEXT NULL;
