/* Need at least 3 indexes for the project */

/* All of the indexes will simply be B-tree types, since there is no reason for them not to be... */

/* 
Index for all the info of a hotel
Reasoning: These things change very rarely and are searched up often. 
  prix might change pretty often but it is probably searched often enough to be worth it
*/
CREATE INDEX IF NOT EXISTS Room_Index
ON Chambre (numero, nomHotel, prix, capacite, peutEtreEtendue, vue);

/* 
Index for all the info of a hotel
Reasoning: These things change very rarely and are searched up often. nasGestionnaire could arguably be left out
*/
CREATE INDEX IF NOT EXISTS Hotel_Index
ON Hotel (nomHotel, nomChaine, classification, adresse, courriel, nombreChambres, nasGestionnaire);

/* 
Index for room comodities
Reasoning: These things change very rarely and are searched up often.
*/
CREATE INDEX IF NOT EXISTS Commodite_Index
ON ChambreCommodite (numero, commodite);

/* 
Indexes below are for contact info such a telephone numbers, emails, etc.
Reasoning: Those things are looked up very often and likely do not change often either
*/
CREATE INDEX IF NOT EXISTS Hotel_Tel_Index
ON Hotel_NumeroTelephone (numeroTelephone);

CREATE INDEX IF NOT EXISTS HotelChain_Tel_Index
ON ChaineHoteliere_NumeroTelephone (numeroTelephone);

CREATE INDEX IF NOT EXISTS HotelChain_Email_Index
ON ChaineHoteliere_Courriel (courriel);
