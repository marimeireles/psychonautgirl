export interface Project {
  Name: string;
  Description: string;
  Status: string;
  Tags: string;
  Link: string;
}

const dataString =
`Name|Description|Status|Tags|Link
Constellation of my read books|What if every category of my "read" books were a constellation in the sky. The clusters (by genre) are different constellations that get more and more stars the more books about that genre I read. It's an interconnected graph and the user can navigate the screen. I got inspired from https://noracore.neocities.org/reading-atlas|to-do|web;astronomy
From paint to life|What if I train a classifier that translates low->high dimensions. E.g.: things that look like an apple in a very low dimension (like a red circle with a little stem coming out of it) are actually "apple". I can then search for the texture of an apple somewhere in a trustworthy database and add into the drawing?
The cool thing about it would be the method it uses to learn how to identify the low level > high level.
Some interesting algorithm I come up with that learns how to read emergence in an "optimized way" (rather than a boring neural network) would be more fun.
But maybe some intermediate step of a diffusion model could also yield interesting results.|to-do|AI;web
Browser addon for social media usage control|Logs you out from a list of websites every time you re-open the tab you must login again. (This might be a good starting point though needs heavy refactoring, etc. https://github.com/v-adhithyan/AutoLogout)|to-do|web
Bird tracker|Current apps for bird tracking don't recognize birds and don't offer a cute interface with good bird pictures.
Claude SOTA is really good at identifying them. I'd like to host a simpler model as a classifier (maybe even a local model?)
and pull pictures from wikipedia in order to track a bird.|to-do|AI;web;IOS;birds
Recovering dynamic activations that govern fruit fly behaviors|Using the known fruit fly connectome as a fixed wiring diagram, we model the fly's brain activation dynamics, recording brain-wave patterns across many behavioral conditions 
(e.g. walking, flying, feeding, courtship). We then solve the inverse problem of inferring the single set of synaptic weights (connection signs and strengths) that reproduces the observed activity across all conditions. We use Kuramoto/Winfree/Others model in order to confirm that the activations are correctly emulating the brain wave patterns recorded on real specimen. Using a diversity of inputs and behaviors, we intend to overcome the ill-posedness that any single recording would have, generalizing across the fly's behavioral repertoire. The nature paper "Prediction of neural activity in connectome-constrained recurrent networks" could be a good starting point.|to-do|AI;theoretical-neuroscience;synchrony
Dynamical system simulations inside SimCity|Using this software https://github.com/marimeireles/simcity-threejs-clone we can build dynamical systems simulations that we would like to test in a real city.|to-do|dynamical-systems;web;urbanism
Emulations|I want to code a few emulations by hand and give them a pretty visualization on the website. Some ideas: the three-body problem, inverse relations (the love problem from Strogatz), and drawing things with Fourier transforms.|to-do|dynamical-systems;web
Making Flow Lenia autopoietic|Can Flow Lenia creatures (the mass-conserving variant of Lenia) become autopoietic? That is, produce and maintain their own boundary and repair themselves after being perturbed.|to-do|a-life|https://claude.ai/public/artifacts/c3c457a0-5796-439d-9562-e2fd39b362c8
Unraveling the principles of epistasis|Why are fitness landscapes learnable, and where are the limits? I use epiplexity to measure how much learnable structure synthetic genomes and the GB1 protein landscape have. Shuffling which amino-acid combinations carry the interactions removes most of the structure, so the specific combinations matter and not just the amount of interaction.|done|biology;information-theory;AI|https://3l3ktr4.mmm.page/learning-epistasis-principles
Principles of intelligence|An essay arguing that intelligence isn't tied to a substrate: it shows up in patterns, algorithms, biology and computers. Goes through Levin's anthrobots and bubble sort, Shannon information, and asks whether we can derive principles of intelligence at all.|done|essay;intelligence|https://3l3ktr4.mmm.page/principles-of-intelligence
Free lunch|Do evolved neural networks get capabilities they were never selected for? I evolved tiny CTRNNs and liquid neural networks to find food on a line, then tested them on signal following, habituation, conditioning and reversal learning. The CTRNNs picked up much more for free than the liquid networks, but the hypothesis is only weakly supported.|done|a-life;AI;evolution|https://3l3ktr4.mmm.page/free-lunch
`

export function parseProjects(): Project[] {
    // A complete row has exactly 3 pipes (4 fields). Keep appending lines until
    // we reach that count — this allows multi-line descriptions even when the
    // trailing fields (status, tags) land on a continuation line.
    // An optional 5th field (link) must sit on the same line as the tags.
    const rows: string[] = [];
    let buffer = '';
    for (const line of dataString.split('\n')) {
        if (line.trim() === '') continue;
        buffer = buffer === '' ? line : `${buffer} ${line.trim()}`;
        const pipeCount = (buffer.match(/\|/g) || []).length;
        if (pipeCount >= 3) {
            rows.push(buffer);
            buffer = '';
        }
    }
    return rows.slice(1).map(row => {
        const [Name, Description, Status, Tags, Link] = row.split('|');
        return {
            Name: Name || '',
            Description: Description || '',
            Status: Status || '',
            Tags: Tags || '',
            Link: (Link || '').trim(),
        };
    }).filter(project => project.Name.trim() !== '');
}
