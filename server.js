// server.js
import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';
import dotenv from 'dotenv';

// 🔐 Carrega variáveis do .env
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ⚙️ Configurações vindas do .env
const TOKEN = process.env.MELHOR_ENVIO_TOKEN;
const CEP_ORIGEM = process.env.CEP_ORIGEM || '89140000';
const URL = 'https://www.melhorenvio.com.br/api/v2/me/shipment/calculate';

// ===============================================
// 🚀 LÓGICA DE CACHE DE FRETE
// ===============================================
const freteCache = {};
const CACHE_TTL_MINUTES = 30; // Tempo de vida do cache: 30 minutos

/**
 * Gera uma chave única para o cache baseada no CEP e nos produtos (IDs e Quantidade).
 * Ordenar a lista de produtos é crucial para que a chave seja consistente.
 */
function generateCacheKey(cepDestino, produtos) {
  // Ordena os produtos apenas pelos campos que afetam o cálculo
  const simplifiedProducts = produtos.map(p => ({
    id: p.id,
    q: p.quantidade || p.quantity || 1,
  }));
  
  // Ordena pelo ID para garantir que a ordem não afete a chave
  const sortedProducts = simplifiedProducts.sort((a, b) => a.id.localeCompare(b.id));

  return `${cepDestino}_${JSON.stringify(sortedProducts)}`;
}
// ===============================================


// 🧮 Função auxiliar para consolidar produtos em um único pacote
function calcularPacote(produtos) {
  // Soma o peso total (em kg)
  const pesoTotal = produtos.reduce(
    (total, p) =>
      total +
      (p.peso || p.weight || 0.5) * (p.quantidade || p.quantity || 1),
    0
  );

  // Calcula o volume total em cm³ (largura × altura × comprimento × quantidade)
  const volumeTotal = produtos.reduce(
    (total, p) =>
      total +
      ((p.largura || p.width || 15) *
        (p.altura || p.height || 10) *
        (p.comprimento || p.length || 20) *
        (p.quantidade || p.quantity || 1)),
    0
  );

  // Converte volume total em um cubo equivalente (para simular o pacote)
  const lado = Math.cbrt(volumeTotal);

  // Define dimensões mínimas exigidas pelo Melhor Envio
  const largura = Math.max(11, Math.round(lado));
  const altura = Math.max(2, Math.round(lado));
  const comprimento = Math.max(16, Math.round(lado));

  return {
    peso: parseFloat(pesoTotal.toFixed(2)),
    largura,
    altura,
    comprimento,
  };
}


// 🚚 Endpoint de cálculo de frete
app.post('/calcular-frete', async (req, res) => {
  try {
    const { cepDestino, produtos } = req.body;

    if (!cepDestino || !Array.isArray(produtos) || produtos.length === 0) {
      return res.status(400).json({ error: 'CEP e produtos são obrigatórios' });
    }

    // 1. GERA A CHAVE E VERIFICA O CACHE
    const cacheKey = generateCacheKey(cepDestino, produtos);
    const cachedEntry = freteCache[cacheKey];
    const now = Date.now();

    if (cachedEntry && cachedEntry.expires > now) {
      // ✅ CACHE HIT: Retorna resultado instantaneamente
      console.log(`[CACHE HIT] Retornando frete em cache para ${cepDestino}.`);
      return res.json(cachedEntry.data);
    }
    
    // ----------------------------------------------------
    // 2. CACHE MISS / EXPIRADO: Chama a API do Melhor Envio
    // ----------------------------------------------------
    
    // Consolida todos os produtos do carrinho
    const pacote = calcularPacote(produtos);
    
    // Nota: O Melhor Envio tem dois formatos de cálculo: por pacote (opção 2) ou por itens (opção 1).
    // Seu código atual usa o formato por itens (products array), o que é válido.
    
    const body = {
        from: { postal_code: CEP_ORIGEM },
        to: { postal_code: cepDestino },
        products: produtos.map((p) => ({
            id: p.id || 'produto',
            width: p.largura || p.width || 15,
            height: p.altura || p.height || 10,
            length: p.comprimento || p.length || 20,
            weight: p.peso || p.weight || 0.5,
            quantity: p.quantidade || p.quantity || 1,
            insurance_value: p.valor || p.price || 0,
            format: 1, // 1 = caixa/pacote (Obrigatório para o formato products)
        })),
        options: {
            receipt: false,
            own_hand: false,
        },
        services: '1,2,3,4,9', 
    }; 

    const response = await fetch(URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${TOKEN}`,
        },
        body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!Array.isArray(data)) {
        console.error('❌ Erro na resposta da API:', data);
        return res.status(400).json({ error: 'Resposta inválida do Melhor Envio', data });
    }

    console.log(`[API CALL] Frete calculado para ${cepDestino}.`);
    
    // 3. ARMAZENA O NOVO RESULTADO NO CACHE
    const expirationTime = now + (CACHE_TTL_MINUTES * 60 * 1000);
    const responseData = { fretes: data.map((item) => ({
        servico: item.name,
        valor: `R$ ${parseFloat(item.price).toFixed(2).replace('.', ',')}`,
        prazo: `${item.delivery_time} dias úteis`,
        empresa: item.company?.name || 'Transportadora',
    }))};

    freteCache[cacheKey] = {
        data: responseData,
        expires: expirationTime,
        timestamp: new Date().toISOString()
    };
    
    // 4. RETORNA O RESULTADO
    return res.json(responseData);
    
  } catch (error) {
    console.error('❌ Erro ao calcular frete:', error);
    res.status(500).json({ error: 'Erro interno no cálculo de frete' });
  }
});

// 🚀 Inicializa o servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server rodando em http://localhost:${PORT}`));