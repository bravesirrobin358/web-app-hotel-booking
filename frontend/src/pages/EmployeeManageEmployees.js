import React, { useEffect, useState } from 'react';
import axios from 'axios';

import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import CardActionArea from '@mui/material/CardActionArea';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import TextField from '@mui/material/TextField';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

export function EmployeeManageEmployees({ userNas }) {
    const [employees, setEmployees] = useState([]);
    const [EditDialogOpen, setEditDialogOpen] = useState(false);
    const [CreationDialogOpen, setCreationDialogOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState({});
    const [newEmployee, setNewEmployee] = useState({ poste: 'receptionniste', nomhotel: '' });
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [existingUsernames, setExistingUsernames] = useState([]);
    const [existingNas, setExistingNas] = useState([]);
    const [allHotels, setAllHotels] = useState([]);

    const possibleJobs = ['gestionnaire', 'receptionniste', 'menage', 'chef', 'serveur'];

    useEffect(() => {
        getEmployees();
        getExistingUsernames()
        getExistingNas();
        getAllHotels();
    }, []);

    useEffect(() => {
        if (allHotels.length > 0) {
            setNewEmployee(prevEmployee => ({
                ...prevEmployee,
                nomhotel: allHotels[0].nomhotel
            }));
        }
    }, [allHotels]);

    // Get all employees in system
    async function getEmployees() {
        try {
            const response = await axios.get('/employe/tousemployes', {});
            console.log(response.data)
            setEmployees(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    // Get all existing NAS
    async function getExistingNas() {
        try {
            const response = await axios.get('/employe/tousnas');
            console.log(response.data)
            const existingNasValues = response.data.map(item => item.nas);
            setExistingNas(existingNasValues);
        } catch (error) {
            console.error(error);
        }
    }

    // Get all existing usernames
    async function getExistingUsernames() {
        try {
            const response = await axios.get('/employe/nomutilisateurs', {});
            const usernames = response.data.map(item => item.nomutilisateur);
            setExistingUsernames(usernames);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    // Get all existing hotels
    async function getAllHotels() {
        try {
            const response = await axios.get('/employe/toushotels');
            setAllHotels(response.data);
        } catch (error) {
            console.error(error);
            throw error;
        }
    }

    async function updateEmployee() {
        console.log(
            selectedEmployee.nas, 
            selectedEmployee.prenom, 
            selectedEmployee.nomfamille, 
            selectedEmployee.adresse,
            selectedEmployee.nomutilisateur,
            selectedEmployee.motdepasse,
            selectedEmployee.originalHotel,
            selectedEmployee.nomhotel,
            selectedEmployee.poste
        )

        if (selectedEmployee.nomutilisateur !== selectedEmployee.originalUsername && existingUsernames.includes(selectedEmployee.nomutilisateur)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Ce nom d'utilisateur est déjà pris.");
            setSnackbarOpen(true);
        } else {
            try {
                await axios.put('/employe/miseajouremploye', {
                    nas: selectedEmployee.nas,
                    prenom: selectedEmployee.prenom,
                    nomFamille: selectedEmployee.nomfamille,
                    adresse: selectedEmployee.adresse,
                    nomUtilisateur: selectedEmployee.nomutilisateur,
                    motDePasse: selectedEmployee.motdepasse,
                    ancienNomHotel: selectedEmployee.originalHotel,
                    nomHotel: selectedEmployee.nomhotel,
                    poste: selectedEmployee.poste
                });

                getEmployees();

                setSnackbarSeverity('success');
                setSnackbarMessage("Mise à jour réussie de l'employé.");
                setSnackbarOpen(true)
                setEditDialogOpen(false);
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la mise à jour de l'employé.");
                setSnackbarOpen(true)
            }
        }
    }

    async function deleteEmployee() {
        try {
            await axios.delete('/employe/supprimeremploye', {
                data: {
                    nas: selectedEmployee.nas
                }
            });

            getEmployees();
            setSnackbarSeverity('success');
            setSnackbarMessage("Employé supprimé avec succès.");
            setSnackbarOpen(true)
            setEditDialogOpen(false);
        } catch (error) {
            console.error(error);
            setSnackbarSeverity('error');
            setSnackbarMessage("Erreur avec la suppression de l'employé.");
            setSnackbarOpen(true)
        }
    }

    async function createEmployee() {
        console.log(newEmployee)
        if (!newEmployee.nas || !newEmployee.prenom || !newEmployee.nomfamille || !newEmployee.adresse ||
            !newEmployee.nomutilisateur || !newEmployee.motdepasse || !newEmployee.poste) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Veuillez remplir tous les champs.");
            setSnackbarOpen(true);
        } else if (existingNas.includes(newEmployee.nas)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le NAS fourni existe déjà.");
            setSnackbarOpen(true);
        } else if (!isValidNas(newEmployee.nas)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le NAS doit comporter 9 chiffres.");
            setSnackbarOpen(true);
        } else if (existingUsernames.includes(newEmployee.nomutilisateur)) {
            setSnackbarSeverity('error');
            setSnackbarMessage("Le nom d'utilisateur fourni existe déjà.");
            setSnackbarOpen(true);
        } else {
            try {
                const newUser = await axios.post('/employe/nouvelemploye', {
                    nas: newEmployee.nas,
                    adresse: newEmployee.adresse,
                    prenom: newEmployee.prenom,
                    nomFamille: newEmployee.nomfamille,
                    nomUtilisateur: newEmployee.nomutilisateur,
                    motDePasse: newEmployee.motdepasse,
                    nomHotel: newEmployee.nomhotel,
                    poste: newEmployee.poste
                });

                console.log(newUser.data);
                setNewEmployee({});
                setSnackbarSeverity('success');
                setSnackbarMessage("Employé créé avec succès.");
                setSnackbarOpen(true)
                setCreationDialogOpen(false);
                getEmployees();
            } catch (error) {
                console.error(error);
                setSnackbarSeverity('error');
                setSnackbarMessage("Erreur avec la création de l'employé.");
                setSnackbarOpen(true)
            }
        }
    }

    const handlePencilClick = async (employee) => {
        setSelectedEmployee({
            ...employee,
            originalUsername: employee.nomutilisateur,
            originalHotel: employee.nomhotel,
            originalJob: employee.poste
        }); // Store original values
        setEditDialogOpen(true);
    }

    const handleCreationClick = async () => {
        setCreationDialogOpen(true);
    }

    const handleEditDialogClose = () => {
        setEditDialogOpen(false);
    }

    const handleCreationDialogClose = () => {
        setCreationDialogOpen(false);
    }

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }

        setSnackbarOpen(false);
    };

    const isValidNas = (nas) => {
        const nasRegex = /^\d{9}$/; // Regex to match 9 digits
        return nasRegex.test(nas);
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="title" style={{ marginBottom: '1rem' }}>Gérer les employés</div>
            <div style={{
                marginBottom: '3rem',
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                justifyContent: 'center'
            }}>
                <Card
                    sx={{
                        margin: '1rem',
                        textAlign: 'start',
                        minWidth: '30rem',
                        maxWidth: 'fit-content',
                        backgroundColor: '#f0f0f0',
                        display: 'flex',
                        flexDirection: 'column'
                    }}
                >
                    <CardActionArea sx={{ width: 'auto', height: '100%' }} onClick={handleCreationClick}>
                        <CardContent>
                            <Typography style={{ color: '#888888', textAlign: 'center' }} variant='h2'>
                                +
                            </Typography>
                            <Typography style={{ color: '#888888', textAlign: 'center' }} variant='h6'>
                                Nouveau employé
                            </Typography>
                        </CardContent>
                    </CardActionArea>
                </Card>
                {employees.map((employee) => (
                    <Card
                        key={employee.nas}
                        sx={{
                            margin: '1rem',
                            textAlign: 'start',
                            minWidth: '30rem',
                            maxWidth: 'fit-content',
                            display: 'flex',
                            flexDirection: 'column'
                        }}

                    >
                        <CardActions sx={{ marginLeft: 'auto', marginBottom: '-3.5rem' }}>
                            <IconButton onClick={() => handlePencilClick(employee)}>
                                <ModeEditIcon />
                            </IconButton>
                        </CardActions>
                        <CardContent>
                            <Typography>
                                NAS: {employee.nas}
                            </Typography>
                            <Typography sx={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                                Nom: {employee.prenom} {employee.nomfamille}
                            </Typography>
                            <Typography>
                                Adresse: {employee.adresse}
                            </Typography>
                            <Typography>
                                Nom utilisateur: {employee.nomutilisateur}
                            </Typography>
                            <Typography>
                                Hotel: {employee.nomhotel ? employee.nomhotel : 'AUCUN'}
                            </Typography>
                            <Typography>
                                Poste: {employee.poste}
                            </Typography>
                        </CardContent>
                    </Card>
                ))}
            </div>
            {/* Dialog for updating employee details */}
            <Dialog
                fullWidth
                maxWidth={"md"}
                open={EditDialogOpen}
                onClose={handleEditDialogClose}
                sx={{ display: 'flex', flexDirection: 'column' }}
            >
                <DialogContent
                    sx={{
                        margin: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        padding: '2rem',
                    }}
                >
                    <Typography variant='h6' sx={{ marginBottom: '1.5rem' }}>
                        Modifier info employé
                    </Typography>
                    <div>
                        <TextField
                            label="NAS"
                            variant="outlined"
                            disabled
                            value={selectedEmployee.nas}
                            sx={{ width: '8rem', margin: '0 1rem 1rem 0' }}
                        />
                        <TextField
                            label="Prénom"
                            variant="outlined"
                            value={selectedEmployee.prenom}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedEmployee({ ...selectedEmployee, prenom: e.target.value })}
                        />
                        <TextField
                            label="Nom Famille"
                            variant="outlined"
                            value={selectedEmployee.nomfamille}
                            sx={{ width: '15rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedEmployee({ ...selectedEmployee, nomfamille: e.target.value })}
                        />
                        <TextField
                            label="Adresse"
                            variant="outlined"
                            value={selectedEmployee.adresse}
                            sx={{ width: '40rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedEmployee({ ...selectedEmployee, adresse: e.target.value })}
                        />
                    </div>
                    <div>
                        <TextField
                            label="Nom utilisateur"
                            variant="outlined"
                            value={selectedEmployee.nomutilisateur}
                            sx={{ width: '20rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedEmployee({ ...selectedEmployee, nomutilisateur: e.target.value })}
                        />
                        <TextField
                            label="Mot de passe"
                            variant="outlined"
                            type='password'
                            value={selectedEmployee.motdepasse}
                            sx={{ width: '19rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedEmployee({ ...selectedEmployee, motdepasse: e.target.value })}
                        />
                    </div>
                    <div>
                        <TextField
                            select
                            label="Hotel"
                            variant="outlined"
                            value={selectedEmployee.nomhotel}
                            SelectProps={{ native: true }}
                            sx={{ width: '20rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedEmployee({ ...selectedEmployee, nomhotel: e.target.value })}
                            disabled={selectedEmployee.poste === 'gestionnaire'}
                        >
                            <option value="">AUCUN</option>
                            {allHotels.map((option) => (
                                <option key={option.nomhotel} value={option.nomhotel}>
                                    {option.nomhotel}
                                </option>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Poste"
                            variant="outlined"
                            value={selectedEmployee.poste}
                            SelectProps={{ native: true }}
                            sx={{ width: '19rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setSelectedEmployee({ ...selectedEmployee, poste: e.target.value })}
                            disabled={selectedEmployee.poste === 'gestionnaire'}
                        >
                            {possibleJobs.map((option) => (
                                (selectedEmployee.poste === 'gestionnaire' || option !== 'gestionnaire') && (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                )
                            ))}
                        </TextField>
                    </div>
                    {selectedEmployee.poste === 'gestionnaire' && (
                        <Typography>
                            Vous ne pouvez pas supprimer ou modifier l'hôtel/le poste des gestionnaires.
                        </Typography>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button
                            color="error"
                            onClick={deleteEmployee}
                            variant="outlined"
                            disabled={selectedEmployee.poste === 'gestionnaire' || selectedEmployee.nas === userNas}
                            sx={{ marginRight: '1rem', fontSize: '1rem' }}
                        >
                            supprimer
                        </Button>
                        <Button variant="contained" onClick={updateEmployee} sx={{ fontSize: '1rem' }}>
                            mettre à jour
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
            {/* Dialog for creating new employee */}
            <Dialog
                fullWidth
                maxWidth={"md"}
                open={CreationDialogOpen}
                onClose={handleCreationDialogClose}
                sx={{ display: 'flex', flexDirection: 'column' }}
            >
                <DialogContent
                    sx={{
                        margin: '1rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        padding: '2rem',
                    }}
                >
                    <Typography variant='h6' sx={{ marginBottom: '1.5rem' }}>
                        Créer nouvel employé
                    </Typography>
                    <div>
                        <TextField
                            label="NAS"
                            variant="outlined"
                            value={newEmployee.nas}
                            sx={{ width: '10rem', margin: '0 1rem 1rem 0' }}
                            error={existingNas.includes(newEmployee.nas)}
                            helperText={existingNas.includes(newEmployee.nas) ? 'Ce NAS est déjà pris.' : ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, nas: e.target.value })}
                        />
                        <TextField
                            label="Prénom"
                            variant="outlined"
                            value={newEmployee.prenom}
                            sx={{ width: '14rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewEmployee({ ...newEmployee, prenom: e.target.value })}
                        />
                        <TextField
                            label="Nom Famille"
                            variant="outlined"
                            value={newEmployee.nomfamille}
                            sx={{ width: '14rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewEmployee({ ...newEmployee, nomfamille: e.target.value })}
                        />
                        <TextField
                            label="Adresse"
                            variant="outlined"
                            value={newEmployee.adresse}
                            sx={{ width: '40rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewEmployee({ ...newEmployee, adresse: e.target.value })}
                        />
                    </div>
                    <div>
                        <TextField
                            label="Nom utilisateur"
                            variant="outlined"
                            value={newEmployee.nomutilisateur}
                            sx={{ width: '20rem', margin: '0 1rem 1rem 0' }}
                            error={existingUsernames.includes(newEmployee.nomutilisateur)}
                            helperText={existingUsernames.includes(newEmployee.nomutilisateur) ? 'Ce nom d\'utilisateur est déjà pris.' : ''}
                            onChange={(e) => setNewEmployee({ ...newEmployee, nomutilisateur: e.target.value })}
                        />
                        <TextField
                            label="Mot de passe"
                            variant="outlined"
                            type='password'
                            value={newEmployee.motdepasse}
                            sx={{ width: '19rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewEmployee({ ...newEmployee, motdepasse: e.target.value })}
                        />
                    </div>
                    <div>
                        <TextField
                            select
                            label="Hotel"
                            variant="outlined"
                            value={newEmployee.nomhotel}
                            SelectProps={{ native: true }}
                            sx={{ width: '20rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewEmployee({ ...newEmployee, nomhotel: e.target.value })}
                        >
                            <option value="">AUCUN</option>
                            {allHotels.map((option) => (
                                <option key={option.nomhotel} value={option.nomhotel}>
                                    {option.nomhotel}
                                </option>
                            ))}
                        </TextField>
                        <TextField
                            select
                            label="Poste"
                            variant="outlined"
                            value={newEmployee.poste}
                            SelectProps={{ native: true }}
                            sx={{ width: '19rem', margin: '0 1rem 1rem 0' }}
                            onChange={(e) => setNewEmployee({ ...newEmployee, poste: e.target.value })}
                        >
                            {possibleJobs.map((option) => (
                                (option !== 'gestionnaire') && (
                                    <option key={option} value={option}>
                                        {option}
                                    </option>
                                )
                            ))}
                        </TextField>
                    </div>
                    <Typography>
                        <div>
                            • Les rôles de gestionnaire ne peuvent pas être créés ici.
                        </div>
                        <div>
                            • Si vous souhaitez créer un gestionnaire pour un nouvel hôtel,
                            choisissez d'abord un autre rôle et hôtel pour l'employé, puis sélectionnez
                            cet employé comme gestionnaire pendant la création de l'hôtel.
                        </div>
                    </Typography>
                    <div style={{ display: 'flex', flexDirection: 'row', marginTop: '1rem' }}>
                        <Button variant="contained" onClick={createEmployee} sx={{ fontSize: '1rem' }}>
                            CRÉER
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
            <Snackbar
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                open={snackbarOpen}
                autoHideDuration={5000}
                onClose={handleCloseSnackbar}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbarSeverity}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </div>
    )
}