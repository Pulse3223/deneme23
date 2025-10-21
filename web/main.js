$(document).ready((function() {
    var progress = 0;
    var count = 0;
    var musicLength = 0;
    var musicIndex = 1;
    var musicPlayed = true;
    var pressedActions = { "updates": false, "all": false, "team": false };

    $(".welcomeText").html(Locales[Config.Locales]["Welcome"]);
    $(".welcomeInfoText").html(Locales[Config.Locales]["WelcomeDesc"]);
    $(".totalPlayTimeBox h1").html(Locales[Config.Locales]["TotalPlayTime"]);
    $(".dateTimeBox h1").html(Locales[Config.Locales]["DateNTime"]);
    $(".your").html(Locales[Config.Locales]["Your"]);
    $(".gameis").html(Locales[Config.Locales]["GameIs"]);
    $(".loading").html(Locales[Config.Locales]["Loading"]);
    $(".yourGameLoadingText").html(Locales[Config.Locales]["LoadingText"]);
    $(".serverUpdateText").html(Locales[Config.Locales]["Update"]);
    $(".musicConrollerText").html(Locales[Config.Locales]["Music"]);
    $(".serverCompanyMembersText").html(Locales[Config.Locales]["Team"]);
    $(".hideUpdateButton h1").html(Locales[Config.Locales]["HideUpdates"]);
    $(".hideTeamButton h1").html(Locales[Config.Locales]["HideTeam"]);
    
    function FormatTime(minutes) {
        var days = Math.floor(minutes / 1440);
        var hours = Math.floor(minutes % 1440 / 60);
        var remainingMinutes = minutes % 60;
        var formattedTime = "";
        formattedTime += days + " " + Locales[Config.Locales]["Days"] + " ";
        formattedTime += hours + " " + Locales[Config.Locales]["Hours"] + " ";
        formattedTime += remainingMinutes + " " + Locales[Config.Locales]["Minutes"];
        return formattedTime;
    }

    function UpdateClockOnly() {
        var now = new Date();
        var hour = now.getHours();
        var minute = now.getMinutes();
        if (hour < 10) {
            hour = "0" + hour;
        }
        if (minute < 10) {
            minute = "0" + minute;
        }
        var currentTime = hour + ":" + minute;
        $(".dateTimeBoxes h3").text(currentTime);
    }

    function UpdateTimeAndDate() {
        var now = new Date();
        var day = now.getDate();
        var month = now.getMonth() + 1;
        var year = now.getFullYear();
        var hour = now.getHours();
        var minute = now.getMinutes();
        if (day < 10) {
            day = "0" + day;
        }
        if (month < 10) {
            month = "0" + month;
        }
        if (hour < 10) {
            hour = "0" + hour;
        }
        if (minute < 10) {
            minute = "0" + minute;
        }
        var currentDate = day + "." + month + "." + year;
        var currentTime = hour + ":" + minute;
        $(".dateTimeBoxes h2").text(currentDate);
        $(".dateTimeBoxes h3").text(currentTime);
        setInterval(UpdateClockOnly, 30000);
    }

    function CreateTeamList() { 
        var team = Config.Team;
        var serverCompanyMembersListBox = document.getElementById('serverCompanyMembersListBox');
        var html = '';
        for (var teamNumber in team) {
            if (team.hasOwnProperty(teamNumber)) {
                var memberInfo = team[teamNumber];

                html += `
                    <div class="serverCompanyMembersList">
                        <div class="avatarBox">
                            <div class="avatarBoxSecond">
                                <img class="avatar" src="../config/${memberInfo.img}" alt="" draggable="false">
                            </div>
                        </div>
                        <h1>${memberInfo.name}</h1>
                        <h2>${memberInfo.rank}</h2>
                    </div>
                `;
            }
        }
        serverCompanyMembersListBox.innerHTML = html;
    }

    function CreateUpdateList() { 
        var updates = Config.Updates;
        var serverUpdateListBox = document.getElementById('serverUpdateListBox');
        var html = '';
        for (var updateNumber in updates) {
            if (updates.hasOwnProperty(updateNumber)) {
                var updateInfo = updates[updateNumber];
                
                html += `
                    <div class="serverUpdateList">
                        <div class="serverUpdateBorder"></div>
                        <h1>${updateInfo.text}</h1>
                        <div class="serverUpdateVersion">
                            <a>Update ${updateInfo.version}</a>
                        </div>
                        <div class="serverUpdateDate">
                            <a>${updateInfo.date}</a>
                        </div>
                    </div>
                `;
            }
        }
        serverUpdateListBox.innerHTML = html;
    }

    function CreateMusicList() { 
        var musics = Config.Musics;
        var playListContain = document.getElementById('playListContain');
        var html = '';
        for (var musicNumber in musics) {
            if (musics.hasOwnProperty(musicNumber)) {
                musicLength = musicLength + 1
                var musicInfo = musics[musicNumber];
                var result = musicInfo.path.split("/")[1];
                var uniqueID = "music_" + musicNumber;
                html += `
                    <div id="${uniqueID}" class="playListSongContain">
                        <div class="playListBorder"></div>
                        <img class="playListImage2" src="../config/${musicInfo.path}/${result}.png" alt="" draggable="false">
                        <img class="playListImage" src="../config/${musicInfo.path}/${result}.png" alt="" draggable="false">
                        <h1>${musicInfo.name}</h1>
                        <h2>${musicInfo.author}</h2>
                        <div class="playListCircle">
                            <img src="images/musicStopped.svg" alt="" draggable="false">
                        </div>
                    </div>
                `;
            }
        }
        playListContain.innerHTML = html;
    }

    function updateProgressBar(currentTime, duration) {
        var progressPercent = (currentTime / duration) * 100;
        $(".musicBar").css("width", progressPercent + "%");
    }    

    function updateProgress(currentTime, duration) {
        var minutes = Math.floor(currentTime / 60);
        var seconds = Math.floor(currentTime % 60);
        var durationMinutes = Math.floor(duration / 60);
        var durationSeconds = Math.floor(duration % 60);
        var currentTimeFormatted = pad(minutes) + ":" + pad(seconds);
        var durationFormatted = pad(durationMinutes) + ":" + pad(durationSeconds);
        $(".musicSet h3").text(currentTimeFormatted + " / " + durationFormatted);
    }
    
    function pad(val) {
        var valString = val + "";
        if (valString.length < 2) {
            return "0" + valString;
        } else {
            return valString;
        }
    }    

    function setVolume(myVolume) {
        var myMedia = document.getElementById('myMedia');
        myMedia.volume = myVolume;
        $('#volume').slider('value', myVolume * 100);
    }

    function PlayAudio(index, myVolume) {
        var path = Config.Musics[index];
        var result = path.path.split("/")[1];
        myMedia.src = `../config/${path.path}/${result}.mp3`;
        myMedia.setAttribute('loop', true);
        $(".musicSet h1").text(`${path.name}`);
        $(".musicSet h2").text(`${path.author}`);
        $(".musicImage").css("background-image", `url("../config/${path.path}/${result}.png")`);
        var playListCircles = document.querySelectorAll('.playListCircle');
        playListCircles.forEach(function(circle) {
            var html = `<img src="images/musicStopped.svg" alt="" draggable="false">`;
            circle.innerHTML = html;
        });
        var playListIndex = document.getElementById('music_' + index);
        var html = `<img src="images/musicPlayed.svg" alt="" draggable="false">`;
        playListIndex.querySelector('.playListCircle').innerHTML = html;
        var secondAction = document.getElementById('secondAction');
        var html = `<img src="images/musicPlayed.svg" alt="" draggable="false">`;
        secondAction.innerHTML = html;
        musicPlayed = true
        myMedia.play();
        setVolume(myVolume);
        setInterval(function() {
            if (progress >= 100) {

            } else {
                progress += Math.random(1, 20);
                UpdateProgress();
            }
            updateProgress(myMedia.currentTime, myMedia.duration);
            updateProgressBar(myMedia.currentTime, myMedia.duration);
        }, 1000);
    }

    function StartImageCarousel() {
        const folderPath = '../config/slide/';
        const filePrefix = 'background';
        const fileextension = '.jpg';
        let currentIndex = 1;
      
        ChangeImage();
        setInterval(ChangeImage, Config.UpdateCarouselTime * 1000);
      
        function ChangeImage() {
            const imagePath = folderPath + filePrefix + currentIndex + fileextension;
            
            CheckImageExistence(imagePath, function (exists) {
                const newImage = $('<img>', { src: imagePath, class: 'vid', alt: 'Image', });
        
                if (exists) {
                $('#video-foreground img').hide();
                $('#video-foreground').append(newImage);
                newImage.hide().fadeIn(1000);
                } else {
                currentIndex = 1;
                $('#video-foreground img').hide();
                newImage.attr('src', folderPath + filePrefix + currentIndex + fileextension);
                $('#video-foreground').append(newImage);
                newImage.hide().fadeIn(1000);
                }
            });
            currentIndex++;
        }
      
        function CheckImageExistence(url, callback) {
            var img = new Image();
            img.onload = function () {
                callback(true);
            };
            img.onerror = function () {
                callback(false);
            };
            img.src = url;
        }
    }

    function UpdateProgress() {
        const normalizedProgress = Math.min(progress / 47.5, 100);
        $('.loadingBarSecond').css('width', normalizedProgress + 4 + '%');
        $('.loadingBarThird').css('width', normalizedProgress + 6 + '%');
        $('.loadingBarThird2').css('width', normalizedProgress + 8 + '%');
    }

    function UpdatePlayTime() { 
        $.post(`http://${Config.ServerIP}/Jakrino_Load_Screen/`, JSON.stringify({}), function(data) {
            var playerData = JSON.parse(data)
            var formatted = FormatTime(playerData);
            $(".totalPlayTimeBox h2").html(formatted);
        })
    }

    const Handlers = {
        startInitFunctionOrder(data) {
            count = data.count;
            UpdateProgress();
        },
    
        initFunctionInvoking(data) {
            progress += 25;
            UpdateProgress();
        },
    
        startDataFileEntries(data) {
            count = data.count;
            UpdateProgress();
        },
    
        performMapLoadFunction(data) {
            progress = 100;
            UpdateProgress();
        },
    };
    
    window.addEventListener('message', function (e) {
        (Handlers[e.data.eventName] || function () { })(e.data);
        if (e.data.eventName === "loadProgress") {
            $(".loadingBar h1").text("%" + (e.data.loadFraction * 100).toFixed(0));
        }
    });

    $('.volumeDownIcon').click(function() {
        setVolume(0);
    });
    $('.volumeUpIcon').click(function() {
        setVolume(1);
    });

    $('.firstAction').click(function() {
        if (0 >= musicIndex - 1) {
            musicIndex = musicLength
            PlayAudio(musicIndex, 0.10);
        } else {
            musicIndex = musicIndex - 1
            PlayAudio(musicIndex, 0.10);
        }
    });
    $('.secondAction').click(function() {
        if (musicPlayed) {
            musicPlayed = false
            var secondAction = document.getElementById('secondAction');
            var html = `<img src="images/musicStopped.svg" alt="" draggable="false">`;
            secondAction.innerHTML = html;
            var playListIndex = document.getElementById('music_' + musicIndex);
            var html = `<img src="images/musicStopped.svg" alt="" draggable="false">`;
            playListIndex.querySelector('.playListCircle').innerHTML = html;
            myMedia.pause();
        } else {
            musicPlayed = true
            var secondAction = document.getElementById('secondAction');
            var html = `<img src="images/musicPlayed.svg" alt="" draggable="false">`;
            secondAction.innerHTML = html;
            var playListIndex = document.getElementById('music_' + musicIndex);
            var html = `<img src="images/musicPlayed.svg" alt="" draggable="false">`;
            playListIndex.querySelector('.playListCircle').innerHTML = html;
            myMedia.play();
        }
    });
    $('.thirdAction').click(function() {
        if (musicLength < musicIndex + 1) {
            musicIndex = 1
            PlayAudio(musicIndex, 0.10);
        } else {
            musicIndex = musicIndex + 1
            PlayAudio(musicIndex, 0.10);
        }
    });

    $('.hideUpdateButton').click(function() {
        if (!pressedActions["updates"]) {
            pressedActions["updates"] = true
            $(".hideUpdateButton h1").html(Locales[Config.Locales]["ShowUpdates"]);
            $(".serverUpdateBox").css("animation", "GoLeftForUpdates 0.5s forwards");
        } else {
            pressedActions["updates"] = false
            $(".hideUpdateButton h1").html(Locales[Config.Locales]["HideUpdates"]);
            $(".serverUpdateBox").css("animation", "GoRightForUpdates 0.5s forwards");
        }
    });
//    $('.hideAllButton').click(function() {
  //      if (!pressedActions["all"]) {
    //        pressedActions["all"] = true
      //      pressedActions["updates"] = true
        //    pressedActions["team"] = true
          //  $(".hideUpdateButton h1").html(Locales[Config.Locales]["ShowUpdates"]);
            //$(".hideTeamButton h1").html(Locales[Config.Locales]["ShowTeam"]);
//            $(".serverUpdateBox").css("animation", "GoLeftForUpdates 0.5s forwards");
  //          $(".serverCompanyMembersBox").css("animation", "GoRightForTeam 0.5s forwards");
    //        $(".musicConrollerContain").css("animation", "GoDownForMusic 0.5s forwards");
      //      $(".actionButtons").css("animation", "GoDownForActions 0.5s forwards");
        //    $(".main").css("animation", "GoUpForAll 0.5s forwards");
//        } else {
  //          pressedActions["all"] = false
    //        pressedActions["updates"] = false
      //      pressedActions["team"] = false
        //    $(".hideUpdateButton h1").html(Locales[Config.Locales]["HideUpdates"]);
          //  $(".hideTeamButton h1").html(Locales[Config.Locales]["HideTeam"]);
            //$(".serverUpdateBox").css("animation", "GoRightForUpdates 0.5s forwards");
//            $(".serverCompanyMembersBox").css("animation", "GoLeftForTeam 0.5s forwards");
  //          $(".musicConrollerContain").css("animation", "GoUpForMusic 0.5s forwards");
    //        $(".actionButtons").css("animation", "GoUpForActions 0.5s forwards");
      //      $(".main").css("animation", "GoDownForAll 0.5s forwards");
      //  }
    //},
    $('.hideTeamButton').click(function() {
        if (!pressedActions["team"]) {
            pressedActions["team"] = true
            $(".hideTeamButton h1").html(Locales[Config.Locales]["ShowTeam"]);
            $(".serverCompanyMembersBox").css("animation", "GoRightForTeam 0.5s forwards");
        } else {
            pressedActions["team"] = false
            $(".hideTeamButton h1").html(Locales[Config.Locales]["HideTeam"]);
            $(".serverCompanyMembersBox").css("animation", "GoLeftForTeam 0.5s forwards");
        }
    });

    $("#volume").slider({
        min: 0,
        max: 100,
        value: 10,
          range: "min",
        slide: function(event, ui) {
            setVolume(ui.value / 100);
        }
    });

    UpdatePlayTime()
    CreateMusicList()
    var myMedia = document.createElement('audio');
    $('.volumeSet').append(myMedia);
    myMedia.id = "myMedia";
    PlayAudio(musicIndex, 0.10);
    CreateUpdateList()
    CreateTeamList()
    UpdateTimeAndDate()

    if (Config.BackgroundVideo) {
        if (Config.UseYoutubeVideo) {
          $('#video-foreground').html(`
          <iframe id="youtube-player" class="vid" src="https://www.youtube.com/embed/${Config.YoutubeVideoID}?enablejsapi=1&autoplay=1&loop=1&playlist=${Config.YoutubeVideoID}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture;" allowfullscreen></iframe>
          `);
          document.getElementById('youtube-player').style.transform = 'scale(1.5)';
        } else {
          $('#video-foreground').html(`
          <video loop muted autoplay id="backgroundvideo" class="vid">
            <source src="../config/video/trailer.webm" type="video/webm">
          </video>`);
        }
    } else {
        StartImageCarousel();
    }

    $('.playListCircle').click(function() {
        var parentDivID = $(this).closest('.playListSongContain').attr('id');
        var result = parentDivID.split("_")[1];
        if (result == musicIndex) {
            if (musicPlayed) {
                musicPlayed = false
                var html = `<img src="images/musicStopped.svg" alt="" draggable="false">`;
                $(this).html(html);
                var secondAction = document.getElementById('secondAction');
                var html = `<img src="images/musicStopped.svg" alt="" draggable="false">`;
                secondAction.innerHTML = html;
                myMedia.pause();
            } else {
                musicPlayed = true
                var html = `<img src="images/musicPlayed.svg" alt="" draggable="false">`;
                $(this).html(html);
                var secondAction = document.getElementById('secondAction');
                var html = `<img src="images/musicPlayed.svg" alt="" draggable="false">`;
                secondAction.innerHTML = html;
                myMedia.play();
            }
        } else {
            musicIndex = result
            PlayAudio(musicIndex, 0.10);
        }
    });

    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            if (!pressedActions["all"]) {
            pressedActions["all"] = true
                pressedActions["updates"] = true
                pressedActions["team"] = true
                $(".hideUpdateButton h1").html(Locales[Config.Locales]["ShowUpdates"]);
                $(".hideTeamButton h1").html(Locales[Config.Locales]["ShowTeam"]);
                $(".serverUpdateBox").css("animation", "GoLeftForUpdates 0.5s forwards");
                $(".serverCompanyMembersBox").css("animation", "GoRightForTeam 0.5s forwards");
                $(".musicConrollerContain").css("animation", "GoDownForMusic 0.5s forwards");
                $(".actionButtons").css("animation", "GoDownForActions 0.5s forwards");
                $(".main").css("animation", "GoUpForAll 0.5s forwards");
            } else {
               // pressedActions["all"] = false
                pressedActions["updates"] = false
                pressedActions["team"] = false
                $(".hideUpdateButton h1").html(Locales[Config.Locales]["HideUpdates"]);
                $(".hideTeamButton h1").html(Locales[Config.Locales]["HideTeam"]);
                $(".serverUpdateBox").css("animation", "GoRightForUpdates 0.5s forwards");
                $(".serverCompanyMembersBox").css("animation", "GoLeftForTeam 0.5s forwards");
                $(".musicConrollerContain").css("animation", "GoUpForMusic 0.5s forwards");
                $(".actionButtons").css("animation", "GoUpForActions 0.5s forwards");
                $(".main").css("animation", "GoDownForAll 0.5s forwards");
            }
        }
    });
}));