const express = require("express")
const fs = require("fs")

const app = express()

app.use(express.json())

// FUNÇÃO PARA LER O JSON
function lerDados() {
    const dados = fs.readFileSync("data.json")
    return JSON.parse(dados)
}

// FUNÇÃO PARA SALVAR
function salvarDados(dados) {
    fs.writeFileSync("data.json", JSON.stringify(dados, null, 2))
}

//
// CADASTRAR CLIENTE
//
app.post("/clientes", (req, res) => {

    const banco = lerDados()

    banco.clientes.push(req.body)

    salvarDados(banco)

    res.json({
        mensagem: "Cliente cadastrado com sucesso!"
    })
})

//
// LISTAR CLIENTES
//
app.get("/clientes", (req, res) => {

    const banco = lerDados()

    res.json(banco.clientes)
})

//
// CONSULTAR CLIENTE POR CPF
//
app.get("/clientes/:cpf", (req, res) => {

    const banco = lerDados()

    const cliente = banco.clientes.find(
        c => c.cpf === req.params.cpf
    )

    if (!cliente) {
        return res.status(404).json({
            erro: "Cliente não encontrado"
        })
    }

    res.json(cliente)
})

//
// ATUALIZAR STATUS
//
app.put("/clientes/:cpf/status", (req, res) => {

    const banco = lerDados()

    const cliente = banco.clientes.find(
        c => c.cpf === req.params.cpf
    )

    if (!cliente) {
        return res.status(404).json({
            erro: "Cliente não encontrado"
        })
    }

    cliente.status = req.body.status
    cliente.score = req.body.score

    salvarDados(banco)

    res.json({
        mensagem: "Status atualizado!"
    })
})

//
// SIMULAR EMPRÉSTIMO
//
app.post("/emprestimo", (req, res) => {

    const { cpf, valor } = req.body

    const banco = lerDados()

    const cliente = banco.clientes.find(
        c => c.cpf === cpf
    )

    if (!cliente) {
        return res.status(404).json({
            erro: "Cliente não encontrado"
        })
    }

    // REGRAS DE NEGÓCIO

    if (cliente.status === "INADIMPLENTE") {
        return res.json({
            aprovado: false,
            motivo: "Cliente inadimplente"
        })
    }

    if (cliente.score < 600) {
        return res.json({
            aprovado: false,
            motivo: "Score insuficiente"
        })
    }

    if (valor > cliente.limite) {
        return res.json({
            aprovado: false,
            motivo: "Valor acima do limite"
        })
    }

    res.json({
        aprovado: true,
        mensagem: "Empréstimo aprovado!"
    })
})

//
// SERVIDOR
//
app.listen(3000, () => {
    console.log("API rodando na porta 3000")
})