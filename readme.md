# Monitor de Rentabilidade — Corridas 99

Aplicação web desenvolvida em **HTML, CSS e JavaScript puro** para apoiar o planejamento diário e o registro de turnos de motoristas de aplicativo (com foco na operação da 99), calculando faturamento bruto necessário, custos operacionais, comparativo de pacotes e indicadores reais de rentabilidade.

## O Problema Resolvido

Na rotina de quem roda por aplicativo, olhar apenas para o valor bruto do dia ou para a média por hora sem descontar custos fixos/variáveis e taxas de pacote pode distorcer a tomada de decisão. Este projeto centraliza:

- Quanto é preciso faturar no bruto para atingir uma **meta líquida** dentro de uma **jornada de horas** desejada.
- Qual modelo de **pacote** faz mais sentido financeiro conforme o volume diário e a frequência de dias rodados (1 dia avulso vs. 3 dias seguidos, ou pacotes por ganho).
- Um **norte objetivo para aceitar corridas** com base em piso de **R$/km bruto** e **ritmo bruto por hora/minuto** compatível com a meta de horas.
- O registro histórico de turnos com cálculo automático de horas a partir de seletores de **Hora Início** e **Hora Término**.

## Funcionalidades

- **Painel de Indicadores (KPIs):** consolida *Lucro Líquido Total*, *Média Lucro / Km*, *Média Ganho / Hora* e *Km Totais Rodados*.
- **Planejamento Calculado & Comparativo de Pacotes:** calcula o bruto necessário considerando meta líquida, custo do pacote, combustível e parâmetros opcionais (abastecimento padrão diário, limite de km/dia e hora média na cidade), comparando cenários econômicos.
- **Norte para Aceitar Corridas:** apresenta referência de **R$/km bruto**, ritmo bruto necessário por hora e equivalência aproximada para blocos de **15 min** e **30 min** de tempo total de corrida para não estourar a meta de horas.
- **Registro de Turnos com Seletores de Horário:** utiliza seletores de *Hora Início* e *Hora Término* (evitando erros de digitação livre e suportando turnos que viram a madrugada) para calcular automaticamente as horas trabalhadas, o lucro líquido, o R$/km, o ganho/hora e o status da meta.
- **Persistência Local e Backup em JSON:** salva configurações e turnos automaticamente no `localStorage` do navegador e permite **Exportar JSON** / **Importar JSON** (`dados.json`) para levar os dados entre navegadores, portas ou ambientes locais.

## Estrutura do Projeto

- `index.html` — Estrutura das seções (KPIs, configurações e pacotes, planejamento, norte para aceitar corridas, registro de turnos e histórico).
- `style.css` — Estilização responsiva e leitura em tema escuro.
- `app.js` — Regras de cálculo financeiro, comparativo de pacotes, cálculo automático de horas pelos seletores, renderização da interface e exportação/importação de JSON.
- `dados.json` — Arquivo de backup/portabilidade gerado ou importado pelo usuário (opcional no repositório; evite incluir dados pessoais).

## Como Executar Localmente

Como o projeto é estático (sem dependências externas ou backend), você pode rodá-lo de duas formas:

1. Abrir o arquivo `index.html` diretamente no navegador; ou
2. Abrir a pasta no **VS Code** e executar com a extensão **Live Server** (ou qualquer servidor HTTP local).

> **Dica de portabilidade:** como o `localStorage` fica isolado por origem/navegador, use o botão **Exportar JSON** para gerar seu `dados.json` e **Importar JSON** ao abrir o projeto em outro ambiente.

## Tecnologias Utilizadas

- HTML5
- CSS3
- JavaScript (ES6+)
- Web Storage API (`localStorage`) e File/Blob APIs para exportação e importação JSON