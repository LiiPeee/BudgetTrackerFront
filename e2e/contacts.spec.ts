import { expect, test } from "./support/fixtures";
import { choose, dialog, goTo, notice } from "./support/ui";

test.describe("contatos", () => {
  test("E05 cria contato, edita o endereço, reabre e vê os dados, exclui com confirmação", async ({ page, signedIn }) => {
    void signedIn;
    const name = `Mercado Central ${Date.now()}`;

    await goTo(page, "Contatos");
    await page.getByRole("button", { name: "Novo Contato" }).click();
    const create = dialog(page, "Novo Contato");
    await create.getByLabel("Nome", { exact: true }).fill(name);
    await create.getByLabel("E-mail").fill("mercado@e2e.test");
    await create.getByLabel("Telefone").fill("11987654321");
    await create.getByLabel("Documento").fill("12.345.678/0001-90");
    await choose(page, create.getByLabel("Tipo de Contato"), "Empresa");
    await create.getByLabel("Rua").fill("Rua das Flores, 10");
    await create.getByLabel("Cidade").fill("Campinas");
    await create.getByLabel("Estado").fill("SP");
    await create.getByLabel("CEP").fill("13010-000");
    await create.getByLabel("País").fill("Brasil");
    await create.getByRole("button", { name: "Criar" }).click();

    await expect(notice(page, "Contato criado com sucesso!")).toBeVisible();
    const row = page.getByRole("row").filter({ hasText: name });
    await expect(row).toContainText("mercado@e2e.test");
    await expect(row).toContainText("(11) 98765-4321");

    await row.getByRole("button", { name: "Editar contato" }).click();
    const edit = dialog(page, "Editar Contato");
    await edit.getByLabel("Rua").fill("Avenida Brasil, 500");
    await edit.getByLabel("Cidade").fill("Ribeirão Preto");
    await edit.getByRole("button", { name: "Atualizar" }).click();
    await expect(notice(page, "Contato editado com sucesso!")).toBeVisible();
    await expect(edit).toBeHidden();

    // Reabre a tela do zero: os dados vêm da API, não do formulário em memória.
    await page.reload();
    await page.getByRole("row").filter({ hasText: name }).getByRole("button", { name: "Editar contato" }).click();
    const reopened = dialog(page, "Editar Contato");
    await expect(reopened.getByLabel("Nome", { exact: true })).toHaveValue(name);
    await expect(reopened.getByLabel("Rua")).toHaveValue("Avenida Brasil, 500");
    await expect(reopened.getByLabel("Cidade")).toHaveValue("Ribeirão Preto");
    await expect(reopened.getByLabel("Estado")).toHaveValue("SP");
    await expect(reopened.getByLabel("CEP")).toHaveValue("13010-000");
    await expect(reopened.getByLabel("Tipo de Contato")).toHaveText("Empresa");
    await page.keyboard.press("Escape");
    await expect(reopened).toBeHidden();

    await page.getByRole("row").filter({ hasText: name }).getByRole("button", { name: "Excluir contato" }).click();
    const confirm = page.getByRole("alertdialog", { name: "Excluir contato?" });
    await expect(confirm).toContainText(name);
    await confirm.getByRole("button", { name: "Cancelar" }).click();
    await expect(page.getByRole("row").filter({ hasText: name })).toBeVisible();

    await page.getByRole("row").filter({ hasText: name }).getByRole("button", { name: "Excluir contato" }).click();
    await page.getByRole("alertdialog", { name: "Excluir contato?" }).getByRole("button", { name: "Excluir" }).click();
    await expect(notice(page, "Contato excluído com sucesso!")).toBeVisible();
    await expect(page.getByRole("row").filter({ hasText: name })).toHaveCount(0);
    await expect(page.getByText("Nenhum contato cadastrado")).toBeVisible();
  });
});
