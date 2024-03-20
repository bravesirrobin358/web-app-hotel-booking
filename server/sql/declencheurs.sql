CREATE OR REPLACE FUNCTION augmenter_montant_de_hotels() RETURNS trigger AS $$
DECLARE
    montant_de_hotels integer;
BEGIN
    SELECT nombreHotels into montant_de_hotels FROM ChaineHoteliere 
	WHERE nomChaine = NEW.nomChaine;
	UPDATE ChaineHoteliere
	SET nombreHotels = montant_de_hotels + 1
	WHERE nomChaine = NEW.nomChaine;
	RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER augmenter_montant_de_hotels
	AFTER INSERT ON Hotel 
	FOR EACH ROW
	EXECUTE FUNCTION augmenter_montant_de_hotels();

CREATE OR REPLACE FUNCTION diminuer_montant_de_hotels() RETURNS trigger AS $$
DECLARE
    montant_de_hotels integer;
BEGIN
    SELECT nombreHotels into montant_de_hotels FROM ChaineHoteliere 
	WHERE nomChaine = OLD.nomChaine;
	UPDATE ChaineHoteliere
	SET nombreHotels = montant_de_hotels - 1
	WHERE nomChaine = OLD.nomChaine;
	RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER diminuer_montant_de_hotels
	AFTER DELETE ON Hotel 
	FOR EACH ROW
	EXECUTE FUNCTION diminuer_montant_de_hotels();


CREATE OR REPLACE FUNCTION augmenter_montant_de_chambres() RETURNS trigger AS $$
DECLARE
    montant_de_chambres integer;
BEGIN
    SELECT nombreChambres into montant_de_chambres FROM Hotel 
	WHERE nomHotel = NEW.nomHotel;
	UPDATE Hotel
	SET nombreChambres = montant_de_chambres + 1
	WHERE nomHotel = NEW.nomHotel;
	RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER augmenter_montant_de_chambres
	AFTER INSERT ON Chambre 
	FOR EACH ROW
	EXECUTE FUNCTION augmenter_montant_de_chambres();

CREATE OR REPLACE FUNCTION diminuer_montant_de_chambres() RETURNS trigger AS $$
DECLARE
    montant_de_chambres integer;
BEGIN
    SELECT nombreChambres into montant_de_chambres FROM Hotel 
	WHERE nomHotel = OLD.nomHotel;
	UPDATE Hotel
	SET nombreChambres = montant_de_chambres - 1
	WHERE nomHotel = OLD.nomHotel;
	RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER diminuer_montant_de_chambres
	AFTER DELETE ON Chambre 
	FOR EACH ROW
	EXECUTE FUNCTION diminuer_montant_de_chambres();


CREATE OR REPLACE FUNCTION mettez_date_reserve() RETURNS trigger AS $$
DECLARE
    aujourdhui date;
BEGIN
    SELECT CURRENT_DATE into aujourdhui;
	NEW.dateReserve := aujourdhui;
	RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER mettez_date_reserve
	Before INSERT ON Location 
	FOR EACH ROW
	when (NOT NEW.estEnregistre)
	EXECUTE FUNCTION mettez_date_reserve();

CREATE OR REPLACE FUNCTION mettez_date_enregistrement() RETURNS trigger AS $$
DECLARE
    aujourdhui date;
BEGIN
    SELECT CURRENT_DATE into aujourdhui;
	NEW.dateEnregistrement := aujourdhui;
	RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER mettez_date_enregistrement
	Before INSERT ON client
	FOR EACH ROW
	EXECUTE FUNCTION mettez_date_enregistrement();