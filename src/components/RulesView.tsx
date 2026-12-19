interface RulesViewProps {
  onStartGame: () => void;
}

export function RulesView({ onStartGame }: RulesViewProps) {
  return (
    <main className="max-w-[920px] mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      <div className="pb-5 border-b border-[#E2E5EA]">
        <p className="text-xs font-medium text-[#5A6270] mb-1">
          Guía rápida
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-[#121417]">
          Cómo leer códigos y dominar el juego
        </h1>
      </div>

      {/* Color Models Explained */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5">
          <p className="font-mono text-sm font-semibold text-[#121417] mb-2">
            HEX · #RRGGBB
          </p>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            Usa pares hexadecimales del <span className="font-mono">00</span> al{' '}
            <span className="font-mono">FF</span> para Rojo, Verde y Azul.{' '}
            <span className="font-mono">#FF0000</span> es rojo puro; valores
            altos e iguales como <span className="font-mono">#EAEAEA</span>{' '}
            producen grises claros.
          </p>
        </div>

        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5">
          <p className="font-mono text-sm font-semibold text-[#121417] mb-2">
            RGB · rgb(r, g, b)
          </p>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            Cada canal va de <span className="font-mono">0</span> a{' '}
            <span className="font-mono">255</span>. Identifica primero qué canal
            domina: si R y G son altos y B es bajo, el resultado será amarillo o
            naranja cálido.
          </p>
        </div>

        <div className="bg-white border border-[#E2E5EA] rounded-xl p-5">
          <p className="font-mono text-sm font-semibold text-[#121417] mb-2">
            HSL · hsl(h°, s%, l%)
          </p>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            El formato más intuitivo: <strong>H</strong> es el ángulo en la
            rueda (0° rojo, 120° verde, 240° azul), <strong>S</strong> es la
            pureza y <strong>L</strong> la claridad (0% negro, 100% blanco).
          </p>
        </div>
      </section>

      {/* Modes & Scoring */}
      <section className="bg-white border border-[#E2E5EA] rounded-xl p-6 space-y-5">
        <h2 className="text-lg font-semibold text-[#121417]">
          Modos, puntuación y atajos de teclado
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-[#4B5563] leading-relaxed">
          <div className="space-y-2">
            <p className="font-semibold text-[#121417]">Modos y formatos</p>
            <p>
              Entrena en 10 modos: <strong>Código a color</strong>,{' '}
              <strong>Color a código</strong>, <strong>Mezcla Lab</strong>,{' '}
              <strong>Armonía</strong>, <strong>Memoria Visual</strong>,{' '}
              <strong>Contraste WCAG</strong>, <strong>Gradiente</strong>,{' '}
              <strong>Temperatura Kelvin</strong>,{' '}
              <strong>Secuencia de Matiz</strong> y{' '}
              <strong>Negativo RGB</strong>; además de 7 formatos incluyendo{' '}
              <strong>Infinito Libre</strong> (guarda tu puntaje cuando quieras)
              y la acción táctica <strong>Cambiar color</strong>. Cada 5.ª ronda
              es una <strong>Ronda Dorada (×2 pts)</strong>; al alcanzar racha 5
              activas <strong>Modo Fiebre (×1.5 pts)</strong>, respondiendo
              rápido ganas <strong>Bono Reflejo (+50 / +100)</strong> y con{' '}
              <strong>Apuesta ×2</strong> doblas el premio.
            </p>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[#121417]">Atajos de teclado</p>
            <ul className="space-y-1">
              <li>
                <span className="font-mono text-xs text-[#121417]">1 – 9</span> ·
                Seleccionar muestra o código directamente
              </li>
              <li>
                <span className="font-mono text-xs text-[#121417]">H</span> ·
                Activar pista cromática
              </li>
              <li>
                <span className="font-mono text-xs text-[#121417]">B</span> ·
                Usar Bomba 50/50
              </li>
              <li>
                <span className="font-mono text-xs text-[#121417]">Enter / Espacio</span> ·
                Avanzar a la siguiente ronda
              </li>
              <li>
                <span className="font-mono text-xs text-[#121417]">M</span> ·
                Silenciar o activar audio
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-4 border-t border-[#ECEEF2] flex justify-end">
          <button
            type="button"
            onClick={onStartGame}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#121417] rounded-lg hover:bg-[#2A2F38] transition-colors cursor-pointer"
          >
            Ir a jugar
          </button>
        </div>
      </section>
    </main>
  );
}
