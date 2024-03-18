import './Header.css';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

export function Header() {
    return (
        <AppBar>
            <Toolbar className="header">
                <Typography className="header-logo-text">
                    eHotels
                </Typography>
            </Toolbar>
        </AppBar>
    )
}