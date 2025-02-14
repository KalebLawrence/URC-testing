import * as React from 'react';
import './Science.css';

const SciencePage = () => {

    return (
        <div id='container'>
            <div id='drill' class='section'>
                <div id='drill-depth-slider' class='vertical-slider vertical-flex'>
                    <label for='drill-depth-slider' class='label'>Drill Depth</label>
                    0 mm
                    <input name='drill-depth-slider' type='range' orient='vertical' defaultValue='10' min='0' max='100'></input>
                    100 mm
                    <div class='warning-line'></div>
                    <button type='button'>Home</button>
                </div>
                <div id='drill-speed' class='vertical-flex'>
                    <div id='drill-speed-slider' class='horizontal-slider vertical-flex'>
                        <label for='drill-speed-slider' class='label'>Drill Speed</label>
                        <div class='slider-left-label'>0 rpm</div>
                        <input name='drill-speed-slider' type='range' defaultValue='10' min='0' max='1000'></input>
                        <div class='slider-right-label'>1000 rpm</div>
                    </div>
                    <div id='drill-speed-input'>
                        <label for='drill-speed' class='label'>Target Drill Speed (RPM)</label>
                        <input type='number' name='drill-speed' min='0' max='5000' defaultValue='0'></input>
                        <button type='button'>Set</button>
                    </div>
                    <div id='drill-speed-direction' class='vertical-flex'>
                        <div>
                            <input type='radio' name='drill-direction' value='forward' id='drill-forward' checked />
                            <label for='drill-forward' class='label'>Forward</label>
                        </div>
                        <div>
                            <input type='radio' name='drill-direction' value='backwards' id='drill-backwards' />
                            <label for='drill-backwards' class='label'>Backwards</label>
                        </div>
                    </div>
                </div>
            </div>

            <div id='soil-collector-depth'>
                <div id='soil-collector-depth-slider' class='vertical-slider vertical-flex'>
                    <label for='soil-collector-depth-slider' class='label'>Soil Collector Depth</label>
                    0 mm
                    <input name='soil-collector-depth-slider' type='range' orient='vertical' defaultValue='10' min='0' max='100'></input>
                    100 mm
                    <div class='warning-line'></div>
                    <button type='button'>Home</button>
                    <div id='soil-collector-direction'>
                        <div>
                            <input type='radio' name='soil-collector-direction' value='forward' id='soil-collector-forward' checked />
                            <label for='soil-collector-forward' class='label'>Forward</label>
                        </div>
                        <div>
                            <input type='radio' name='soil-collector-direction' value='backwards' id='soil-collector-backwards' />
                            <label for='soil-collector-backwards' class='label'>Backwards</label>
                        </div>
                        <div>
                            <input type='checkbox' name='soil-collector-on-indicator' id='soil-collector-on-indicator' />
                            <label for='soil-collector-on-indicator' class='label'>On</label>
                        </div>
                    </div>
                </div>
                <div id='collector'>
                    <div id='collector-input'>
                        <label for='collector-ml' class='label'>mL</label>
                        <input type='number' name='collector-ml' min='0' max='1000' defaultValue='0'></input>
                    </div>
                    <div id='collector-choices' class='vertical-flex'>
                        <div>
                            <input type='radio' name='collector-choice' value='1' id='collector-1' checked />
                            <label for='collector-1' class='label'>Collector 1</label>
                        </div>
                        <div>
                            <input type='radio' name='collector-choice' value='2' id='collector-2' />
                            <label for='collector-2' class='label'>Collector 2</label>
                        </div>
                        <button type='button' id='collector-pump-to'>Pump to Collector</button>
                        <button type='button' id='collector-pump-from'>Pump from Collector</button>
                    </div>
                </div>
            </div>
            <div id='cuvette'>
                <div>
                    <label class='label'>Cuvette</label>
                    <div id='cuvette-baeyer'>
                        <label for='cuvette-baeyer-ml' class='label'>mL</label>
                        <input type='number' name='cuvette-baeyer-ml' class='cuvette-input' min='0' max='1000' defaultValue='0'></input>
                        <button type='button' id='cuvette-baeyer-pump'>Pump Baeyer's Reagant to Cuvette</button>
                    </div>
                    <div id='cuvette-hcl'>
                        <label for='cuvette-hcl-ml' class='label'>mL</label>
                        <input type='number' name='cuvette-hcl-ml' class='cuvette-input' min='0' max='1000' defaultValue='0'></input>
                        <button type='button' id='cuvette-hcl-pump'>Pump HCl to Cuvette</button>
                    </div>
                </div>
                <div id='cuvette-rotation'>
                    <div id='cuvette-rotation-input'>
                        <label for='cuvette-degrees' class='label'>Degrees</label>
                        <input type='number' name='cuvette-degrees' min='0' max='180' defaultValue='1'></input>
                    </div>
                    <div class='vertical-flex'>
                        <button type='button' id='cuvette-rotate-forward'>Rotate Forward</button>
                        <button type='button' id='cuvette-rotate-backwards'>Rotate Backwards</button>
                    </div>
                </div>
            </div>
            <div id='spectrometer-buttons' class='vertical-flex'>
                <label class='label'>Spectrometer</label>
                <button type='button' id='spectrometer-collect-button'>Spectrometer Collect Data</button>
                <button type='button' id='spectrometer-graph-button'>Spectrometer Graph Data</button>
                <button type='button' id='spectrometer-save-button'>Spectrometer Save Data</button>
                <div id='lightbulb'>
                    <input type='checkbox' name='lightbulb-on-indicator' id='lightbulb-on-indicator' />
                    <label for='lightbulb-on-indicator' class='label'>Lightbulb On/Off</label>
                </div>
            </div>
        </div>
    );
}

export default SciencePage;