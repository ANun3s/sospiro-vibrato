# Sospiro Vibrato: The Art of Resonance

Experiência 3D cinematográfica sobre o Sospiro Vibrato Eau de Parfum. **Projeto conceitual independente**, sem vínculo com a marca, sem venda.

## Usar

```
npm install
npm run dev        # desenvolvimento
npm run build      # tipos + produção + HTML pré-renderizado em dist/
npm run preview    # http://localhost:4173
npm test           # testes de ponta a ponta (com o preview ativo e o Chrome instalado)
npm run deploy     # constrói e publica em https://anun3s.github.io/sospiro-vibrato/
```

Parâmetros de teste no endereço: `?q=0|1|2` fixa o nível gráfico, `?nogl` força a versão sem WebGL.

## Como está organizado

| Pasta | Conteúdo |
|---|---|
| `src/data/perfume.ts` | Todos os factos, notas, relatos e fontes. Para mudar texto factual, é aqui. |
| `src/experience/Scene/director.ts` | A "partitura": câmara, luz e cor de cada secção, ligadas à rolagem. |
| `src/experience/` | Frasco, notas, água, órbitas, pirâmide, ondas, luz, materiais e shaders. |
| `src/components/` | Secções, navegação, tipografia e interações em HTML acessível. |
| `src/utils/` | Estado partilhado, nível gráfico automático, som gerado por código. |
| `scripts/` | Geração de texturas (Canvas), modelos (Blender 5.3) e imagens. |
| `tests/` | `e2e.mjs`, `a11y.mjs`, `fps.mjs`, `lighthouse.sh`, `shots.mjs`. |

Um só canvas atravessa a página inteira. O HTML é pré-renderizado e legível antes de o 3D carregar. A cena pausa sob a ficha técnica.

## Regenerar recursos

1. `npm run textures`
2. `bash scripts/assets.sh assets-src/polyhaven` (variável `BLENDER` para outro caminho)
3. `npm run build`, `npm run preview` e `node scripts/captures.mjs` (imagem alternativa e de partilha)

## Licenças

- Gengibre (`food_ginger_01`) e madeira (`oak_veneer_01`): Poly Haven, CC0.
- Bodoni Moda e Manrope: SIL Open Font License.
- Restantes modelos, texturas e sons: originais, gerados por código.
- Nome, emblema e desenho do frasco pertencem aos titulares da marca. Publicar o site exige avaliar esse uso.

## Limitações conhecidas

- A profundidade lateral do frasco é interpretação: só havia fotos frontais.
- Não foi encontrada lista oficial de ingredientes (INCI); o site diz isso e não reproduz listas de terceiros.
- Duração e projeção são relatos de terceiros, não medições.
- `canonical`, `og:url` e `og:image` apontam para o GitHub Pages. Se o endereço mudar, atualizar `index.html`.
- Testado só no Chrome (Windows, AMD integrada), com telemóvel e tablet emulados. Safari, Firefox e aparelhos reais por testar.
