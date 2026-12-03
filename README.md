# Família Dias — Site de Natal

Árvore de Natal feita de caracteres de código, desenhada em Canvas, servida por Flask.

## Estrutura
```
.
├── app.py
├── requirements.txt
├── templates/index.html
└── static/
    ├── css/style.css
    └── js/main.js
```

## Instalação e execução
```
python -m venv venv
source venv/bin/activate      # Windows: venv\\Scripts\\activate
pip install -r requirements.txt
python app.py
```
Abra http://localhost:5000.

## Controles
- Clique/toque: faíscas de luz
- Reiniciar: recomeça a animação de abertura
- Som: liga/desliga a melodia natalina
