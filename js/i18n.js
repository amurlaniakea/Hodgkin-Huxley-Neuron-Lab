/* SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
 * SPDX-License-Identifier: AGPL-3.0-or-later */
'use strict';
// key: [es, en, fr]
const T = {
 title:['Laboratorio de la neurona Hodgkin-Huxley','Hodgkin-Huxley Neuron Lab','Laboratoire du neurone de Hodgkin-Huxley'],
 lead:['Mira cómo se abren los canales de sodio y potasio, cómo nace un impulso y cómo viaja por el axón.','Watch sodium and potassium channels open, a spike appear and travel down the axon.','Observez les canaux sodium et potassium s’ouvrir, l’influx naître et parcourir l’axone.'],
 theme:['Claro / oscuro','Light / dark','Clair / sombre'],
 I:['Corriente (µA/cm²)','Current (µA/cm²)','Courant (µA/cm²)'],
 dur:['Duración del estímulo (ms)','Stimulus duration (ms)','Durée du stimulus (ms)'],
 na:['Canales de Na⁺ disponibles (bajar = TTX)','Na⁺ channels available (lower = TTX)','Canaux Na⁺ disponibles (baisser = TTX)'],
 k:['Canales de K⁺ disponibles (bajar = TEA)','K⁺ channels available (lower = TEA)','Canaux K⁺ disponibles (baisser = TEA)'],
 memb:['La membrana en directo','The membrane, live','La membrane en direct'],
 play:['Pausa / seguir','Pause / play','Pause / lecture'],
 out:['fuera','outside','extérieur'], ins:['dentro','inside','intérieur'],
 volt:['Voltaje: Hodgkin-Huxley frente a Integrate-and-Fire','Voltage: Hodgkin-Huxley vs Integrate-and-Fire','Tension : Hodgkin-Huxley et Integrate-and-Fire'],
 gates:['Compuertas: m (activa Na⁺), h (inactiva Na⁺), n (activa K⁺)','Gates: m (Na⁺ activation), h (Na⁺ inactivation), n (K⁺ activation)','Portes : m (activation Na⁺), h (inactivation Na⁺), n (activation K⁺)'],
 spikes:['Impulsos','Spikes','Potentiels d’action'],
 prop:['Propagación por 5 cm de axón','Propagation along 5 cm of axon','Propagation sur 5 cm d’axone'],
 vel:['Velocidad de conducción','Conduction velocity','Vitesse de conduction'],
 noprop:['El impulso no se propaga','The spike does not propagate','L’influx ne se propage pas'],
 learn:['Para clase','For class','Pour le cours'],
 q1:['Sube la corriente desde 0. ¿Aparece “medio” impulso? Eso es el todo o nada.','Raise the current from 0. Do you ever get “half” a spike? That is all-or-none.','Augmentez le courant depuis 0. Obtient-on un « demi » potentiel ? C’est le tout ou rien.'],
 q2:['Baja el Na⁺ disponible: ¿qué pasa con la altura y la velocidad?','Lower the available Na⁺: what happens to height and speed?','Réduisez le Na⁺ disponible : que deviennent l’amplitude et la vitesse ?'],
 q3:['Compara los dos modelos: ¿qué fenómenos no puede mostrar Integrate-and-Fire?','Compare both models: which phenomena can Integrate-and-Fire not show?','Comparez les deux modèles : quels phénomènes l’Integrate-and-Fire ne montre-t-il pas ?'],
 limits:['Modelo educativo del axón gigante de calamar a 6,3 °C. No es una herramienta clínica. El modelo LIF usa umbral −55 mV, reinicio −70 mV y refractario de 2 ms.','Educational model of the squid giant axon at 6.3 °C. Not a clinical tool. The LIF model uses a −55 mV threshold, −70 mV reset and 2 ms refractory period.','Modèle pédagogique de l’axone géant de calmar à 6,3 °C. Pas un outil clinique. Le modèle LIF utilise un seuil de −55 mV, une remise à −70 mV et 2 ms réfractaires.'],
 refs:['Fuentes','Sources','Sources'], code:['Código en GitHub','Source on GitHub','Code sur GitHub'],
 motto:['«Tecnósfera al servicio de la Biósfera.» «La Paz Es El Camino.»','“Technosphere in service of the Biosphere.” “Peace Is The Way.”','« La technosphère au service de la biosphère. » « La paix est le chemin. »']
};
if (typeof module !== 'undefined') module.exports = T;
