
        const usernameInput = document.getElementById('usernameInput');
        const searchBtn = document.getElementById('searchBtn');
        const loading = document.getElementById('loading');
        const errorDiv = document.getElementById('error');
        const profileCard = document.getElementById('profileCard');

        // Profile elements
        const avatar = document.getElementById('avatar');
        const nameEl = document.getElementById('name');
        const usernameEl = document.getElementById('username');
        const bioEl = document.getElementById('bio');
        const reposCount = document.getElementById('repos');
        const followersCount = document.getElementById('followers');
        const followingCount = document.getElementById('following');
        const gistsCount = document.getElementById('gists');
        const linksDiv = document.getElementById('links');
        const reposList = document.getElementById('reposList');
        const viewMore = document.getElementById('viewMore');

        async function fetchGitHubUser(username) {
            if (!username.trim()) {
                showError('Please enter a GitHub username');
                return;
            }

            showLoading(true);
            hideError();
            hideProfile();

            try {
                // Fetch user data
                const userResponse = await fetch(`https://api.github.com/users/${username}`);
                
                if (!userResponse.ok) {
                    if (userResponse.status === 404) {
                        throw new Error(`User "${username}" not found on GitHub`);
                    } else if (userResponse.status === 403) {
                        throw new Error('API rate limit exceeded. Please try again later.');
                    } else {
                        throw new Error(`Error: ${userResponse.status}`);
                    }
                }

                const userData = await userResponse.json();

                // Fetch repositories
                const reposResponse = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`);
                const reposData = await reposResponse.json();

                displayProfile(userData, reposData);
                showProfile();
            } catch (error) {
                showError(error.message);
            } finally {
                showLoading(false);
            }
        }

        function displayProfile(user, repos) {
            // Basic info
            avatar.src = user.avatar_url || 'https://via.placeholder.com/150';
            avatar.alt = `${user.login}'s avatar`;
            nameEl.textContent = user.name || user.login;
            usernameEl.textContent = `@${user.login}`;
            bioEl.textContent = user.bio || 'No bio provided';
            
            // Stats
            reposCount.textContent = user.public_repos || 0;
            followersCount.textContent = user.followers || 0;
            followingCount.textContent = user.following || 0;
            gistsCount.textContent = user.public_gists || 0;
            
            // Links
            linksDiv.innerHTML = '';
            if (user.blog) {
                const blogLink = document.createElement('a');
                blogLink.href = user.blog.startsWith('http') ? user.blog : `https://${user.blog}`;
                blogLink.target = '_blank';
                blogLink.textContent = '🌐 Website';
                linksDiv.appendChild(blogLink);
            }
            
            if (user.twitter_username) {
                const twitterLink = document.createElement('a');
                twitterLink.href = `https://twitter.com/${user.twitter_username}`;
                twitterLink.target = '_blank';
                twitterLink.textContent = `🐦 @${user.twitter_username}`;
                linksDiv.appendChild(twitterLink);
            }
            
            const githubLink = document.createElement('a');
            githubLink.href = user.html_url;
            githubLink.target = '_blank';
            githubLink.textContent = '🐙 GitHub Profile';
            linksDiv.appendChild(githubLink);
            
            if (user.location) {
                const locationSpan = document.createElement('span');
                locationSpan.style.cssText = 'color: #666; font-size: 0.9em;';
                locationSpan.textContent = `📍 ${user.location}`;
                linksDiv.appendChild(locationSpan);
            }
            
            // Repositories
            reposList.innerHTML = '';
            if (repos && repos.length > 0) {
                repos.forEach(repo => {
                    const repoCard = document.createElement('div');
                    repoCard.className = 'repo-card';
                    
                    repoCard.innerHTML = `
                        <h4>📦 ${repo.name}</h4>
                        <p>${repo.description || 'No description provided'}</p>
                        <div class="repo-stats">
                            <span>⭐ ${repo.stargazers_count || 0}</span>
                            <span>🍴 ${repo.forks_count || 0}</span>
                            <span>🔄 ${repo.language || 'N/A'}</span>
                        </div>
                    `;
                    
                    repoCard.addEventListener('click', () => {
                        window.open(repo.html_url, '_blank');
                    });
                    
                    repoCard.style.cursor = 'pointer';
                    reposList.appendChild(repoCard);
                });
                
                // View more link
                viewMore.innerHTML = `<a href="${user.html_url}?tab=repositories" target="_blank">View all ${user.public_repos} repositories →</a>`;
            } else {
                reposList.innerHTML = '<p style="color: #666;">No public repositories found.</p>';
                viewMore.innerHTML = '';
            }
        }

        function showLoading(show) {
            if (show) {
                loading.classList.add('show');
            } else {
                loading.classList.remove('show');
            }
        }

        function showError(message) {
            errorDiv.textContent = message;
            errorDiv.classList.add('show');
        }

        function hideError() {
            errorDiv.classList.remove('show');
        }

        function showProfile() {
            profileCard.classList.add('show');
        }

        function hideProfile() {
            profileCard.classList.remove('show');
        }

        // Search function
        function search() {
            const username = usernameInput.value.trim();
            if (username) {
                fetchGitHubUser(username);
            } else {
                showError('Please enter a GitHub username');
            }
        }

        // Event listeners
        searchBtn.addEventListener('click', search);
        usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                search();
            }
        });

        // Load default profile on page load
        window.addEventListener('load', () => {
            fetchGitHubUser('octocat');
        });