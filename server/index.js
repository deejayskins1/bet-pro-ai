import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 8787;

const demoEvents = {
  football: [
    {id:'demo-f1',league:'LaLiga',home:'Real Madrid',away:'Sevilla',date:null,status:'DEMO',demo:true},
    {id:'demo-f2',league:'Premier League',home:'Arsenal',away:'Liverpool',date:null,status:'DEMO',demo:true}
  ],
  nba: [
    {id:'demo-n1',league:'NBA',home:'Golden State Warriors',away:'Toronto Raptors',date:null,status:'DEMO',demo:true},
    {id:'demo-n2',league:'NBA',home:'Boston Celtics',away:'New York Knicks',date:null,status:'DEMO',demo:true}
  ]
};

app.get('/api/health', (_req,res) => res.json({
  ok:true,
  mode: process.env.API_FOOTBALL_KEY && process.env.API_BASKETBALL_KEY ? 'partial-live-configured' : 'demo',
  providers: {
    football: process.env.API_FOOTBALL_KEY ? 'configured' : 'demo',
    nba: process.env.API_BASKETBALL_KEY ? 'configured' : 'demo'
  }
}));

app.get('/api/events/:sport', async (req,res) => {
  const sport = req.params.sport;
  if (!['football','nba'].includes(sport)) return res.status(400).json({error:'Deporte no válido'});
  // Until provider credentials are configured, only clearly labelled demo fixtures are returned.
  // Provider integrations belong here so private API keys never reach the browser.
  res.json({sport,source:'demo',notice:'Datos ilustrativos; no son eventos reales ni calendarios actuales.',events:demoEvents[sport]});
});

app.get('/api/markets/:sport', (req,res) => {
  const markets = {
    football:['Remates','Remates a puerta','Faltas cometidas','Faltas recibidas','Tarjetas','Córners','Goles'],
    nba:['Puntos','Rebotes','Asistencias','PRA','Triples','Robos','Tapones']
  };
  const result = markets[req.params.sport];
  if (!result) return res.status(404).json({error:'Deporte no disponible'});
  res.json({markets:result});
});

app.use(express.static('dist'));

app.get('*', (_req, res) => {
  res.sendFile('index.html', { root: 'dist' });
});

app.listen(PORT, () => console.log('BET PRO AI escuchando en el puerto', PORT));
