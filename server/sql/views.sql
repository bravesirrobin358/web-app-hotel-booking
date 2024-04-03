/* Premire vue, montant de chambre disponible par zone (adresse? hotel?) */
CREATE OR REPLACE VIEW view1 AS
SELECT Hotel.nomHotel,
       COUNT(DISTINCT Chambre.numero) AS chambres_disponible
FROM Hotel 
LEFT JOIN Chambre ON Hotel.nomHotel = Chambre.nomHotel
LEFT JOIN Location ON Chambre.numero = Location.numero AND Chambre.nomHotel = Location.nomHotel
WHERE Location.estEnregistre = FALSE OR Location.estEnregistre IS NULL
GROUP BY Hotel.nomHotel;

/* Deuxiemme vue, capacite totale de chaque hotel */
CREATE OR REPLACE VIEW view2 AS
SELECT nomHotel, SUM(capacite) AS capacite_totale
FROM Chambre
GROUP BY nomHotel
ORDER BY nomHotel;