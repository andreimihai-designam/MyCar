# Reguli implementate

Bani: intrările monetare au maxim două zecimale și sunt calculate în bani. Litrii au maxim trei zecimale, prețul pe litru maxim patru. Înmulțirea folosește BigInt cu scalare și rotunjire o singură dată la bani; totalurile folosesc bani întregi.

Consum: sortare cronologică, primul plin este referință; toate alimentările ulterioare până la următorul plin intră în interval. Alimentările parțiale sunt incluse. Km trebuie să fie pozitivi. Media este ponderată după distanță, nu media aritmetică a consumurilor. Costul combustibil/km folosește costurile acelorași intervale.

Nivel: procent introdus manual × capacitate rezervor. Autonomie: litri estimați / consum mediu valid × 100. Lipsa intrărilor produce Necunoscut. Estimarea este datată și nu se prezintă ca nivel live.

Întreținere: ultimul km + interval; ultima dată + luni calendaristice, cu limitare la ultima zi a lunii. Primul prag atins produce scadența. O intervenție selectată și confirmată actualizează referința; corectarea/ștergerea ei recalculează din istoric și baseline. Nu există intervale de producător inventate.

Acte: expirare minus data calendaristică Europe/Bucharest. Zero = astăzi; negativ = expirat. Documentele noi se adaugă ca reînnoiri, fără ștergerea istoricului. Avertizările folosesc ultima valabilitate pentru fiecare tip.

Kilometraj: citiri întregi pozitive sau zero; valorile de la date diferite trebuie să respecte cronologia. Referința Golf VI din prompt nu este introdusă automat.

Cheltuielile combustibil/service/documente sunt generate și actualizate atomic, legate de sursă. Se editează sursa, nu copia financiară. Cost/km general folosește cheltuielile dintre citirile perioadei. Bugetul rămas = bugetul lunii minus cheltuielile ei.

JARVIS explică observațiile, termenele, depășirea bugetului și pragul personal de consum. Nu diagnostichează defecțiuni, nu calculează sănătate procentuală și nu deduce cantități din MIN/MAX.
