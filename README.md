# Hodgkin-Huxley Neuron Lab

**Demo:** https://amurlaniakea.github.io/Hodgkin-Huxley-Neuron-Lab/

## Español
Teoría, guía del profesorado y autoevaluación.

Pinza de voltaje, doble pulso (periodo refractario) y temperatura.

Clase guiada con 6 experimentos, fases en directo, corrientes iónicas, curva f–I, control del tiempo y exportación CSV.

Laboratorio educativo y visual, sin dependencias: canales de Na⁺ y K⁺ animados, potencial de acción, compuertas m/h/n, comparación con Integrate-and-Fire y propagación por el axón (ecuación del cable).
Uso: abre `index.html` o `python3 -m http.server 8000`. Tests: `node --test tests/*.test.js`.
Límites: axón gigante de calamar a 6,3 °C por defecto (Q10 = 3 para otras temperaturas), integración de Euler explícita; no es una herramienta clínica.

## English
Theory, teacher guide and self-test.

Voltage clamp, paired pulses (refractory period) and temperature.

Six guided experiments, live phases, ionic currents, f–I curve, time scrubbing and CSV export.

Dependency-free visual teaching lab: animated Na⁺ and K⁺ channels, action potential, m/h/n gates, Integrate-and-Fire comparison and axonal propagation (cable equation).
Run: open `index.html` or `python3 -m http.server 8000`. Tests: `node --test tests/*.test.js`.
Limits: squid giant axon at 6.3 °C, explicit Euler integration; not a clinical tool.

## Français
Théorie, guide de l’enseignant et auto-évaluation.

Voltage imposé, double impulsion (période réfractaire) et température.

Six expériences guidées, phases en direct, courants ioniques, courbe f–I, contrôle du temps et export CSV.

Laboratoire pédagogique visuel sans dépendances : canaux Na⁺ et K⁺ animés, potentiel d’action, portes m/h/n, comparaison avec l’Integrate-and-Fire et propagation axonale (équation du câble).
Utilisation : ouvrir `index.html` ou `python3 -m http.server 8000`. Tests : `node --test tests/*.test.js`.
Limites : axone géant de calmar à 6,3 °C, intégration d’Euler explicite ; pas un outil clinique.

## Modelo / Model / Modèle
`C dV/dt = I − gNa·m³h(V−ENa) − gK·n⁴(V−EK) − gL(V−EL)`, con gNa=120, gK=36, gL=0,3 mS/cm²; ENa=50, EK=−77, EL=−54,387 mV.

## Fuentes / References / Sources
- Hodgkin & Huxley (1952). J Physiol 117:500–544. https://doi.org/10.1113/jphysiol.1952.sp004764
- Brunel & van Rossum (2007). Biol Cybern 97:337–339. https://doi.org/10.1007/s00422-007-0190-0
- Izhikevich (2004). IEEE Trans Neural Netw 15:1063–1070. https://doi.org/10.1109/TNN.2004.832719

## Cómo citar / How to cite / Citation
Ver `CITATION.cff`.

## Licencia
AGPL-3.0-or-later. © 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>

[MagoPredator SPAIN](https://dev.to/magopredator)
