let cl = console.log;

const userForm = document.getElementById('userForm');
const findUserControl = document.getElementById('findUser');
const userContainer = document.getElementById('userContainer');
const loader = document.getElementById('loader');

let BASE_URL = `https://api.github.com/users`;

const makeApiCall = async (methodName, user_url, body) => {
    loader.classList.remove('d-none')
    let msg = body ? JSON.stringify(body) : null;
    try {
        let res = await fetch(user_url, {
            method: methodName,
            body: msg,
            headers: {
                "content-type": "application/json"
            }
        });
        if (!res.ok) {
            throw new Error(`${res.status}`);
        } else {
            return res.json();
        }
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        userForm.reset();
        loader.classList.add('d-none')
    }
}

const createLink = (arr) => {
    let result = ``;
    arr.forEach(f => {
        result += `<li><a href="${f.html_url}" target="_blank">${f.name}</a></li>`;
    });
    return result;
}

const onUI = (obj, arr) => {
    let result = `<div class="col-lg-6 col-md-6 col-sm-12 offset-lg-3 offset-md-3">
                <div class="card">
                    <div class="card-body">
                        <div class="profile">
                            <div class="figure">
                                <img
                                src="${obj.avatar_url}"
                                alt="Img">
                            </div>
                            <div class="userName pl-4">
                                <h3>${obj.name ?? obj.login}</h3>
                            </div>
                        </div>
                        <div class="followers d-flex justify-content-between pt-3">
                            <h4 class="f1">${obj.followers} Followers</h4>
                            <h4 class="f2">${obj.following} Following</h4>
                            <h4 class="f3">${obj.public_repos} Repos</h4>
                        </div>
                        <div class="repos mb-0 mt-0">
                            <ul>
                                ${createLink(arr)}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>`;
    userContainer.innerHTML = result;
}

const onSubmitUser = async (eve) => {
    eve.preventDefault();
    let userName = findUserControl.value.trim();
    cl(userName);

    let userName_Url = `${BASE_URL}/${userName}`;
    let userRepo_Url = `${userName_Url}/repos?sort=created`;

    let promiseArr = [
        makeApiCall('GET', userName_Url, null),
        makeApiCall('GET', userRepo_Url, null)
    ];

    let [userName_Obj, userRepoDetails] = await Promise.all(promiseArr);
    cl(userName_Obj, userRepoDetails);

    if (userRepoDetails.length > 5) {
        userRepoDetails = userRepoDetails.slice(0, 5);
    }

    onUI(userName_Obj, userRepoDetails);
}

userForm.addEventListener('submit', onSubmitUser);
